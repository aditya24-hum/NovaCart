import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * POST /api/orders/create
 *
 * Secure server-side order creation.
 *
 * Request body:
 *   {
 *     addressId: string          – UUID of the saved delivery address
 *     cartItems: Array<{         – Products the user wants to order
 *       productId: string
 *       quantity:  number
 *     }>
 *   }
 *
 * Security guarantees:
 *   1. The user must be authenticated (session checked server-side).
 *   2. Prices are fetched fresh from the database — never trusted from the browser.
 *   3. The delivery address must belong to the authenticated user.
 *   4. Stock is checked for every item before inserting.
 *   5. Order + order_items are inserted inside a single DB-side RPC transaction
 *      so the operation is atomic (all-or-nothing).
 *   6. The anon/publishable key is used; no service-role key is exposed.
 */

// Shape of each item the browser sends
interface CartItemInput {
  productId: string;
  quantity: number;
}

interface AddressRow {
  id: string;
  user_id: string;
}

export async function POST(request: NextRequest) {
  // ── 1. Parse and lightly validate request body ─────────────────────────────
  let body: { addressId?: unknown; cartItems?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { addressId, cartItems } = body;

  if (typeof addressId !== "string" || !addressId.trim()) {
    return NextResponse.json({ error: "addressId is required." }, { status: 400 });
  }

  if (!Array.isArray(cartItems) || cartItems.length === 0) {
    return NextResponse.json({ error: "Cart is empty." }, { status: 400 });
  }

  // Validate each cart item shape
  const items: CartItemInput[] = [];
  for (const item of cartItems) {
    if (
      typeof item !== "object" ||
      item === null ||
      typeof item.productId !== "string" ||
      typeof item.quantity !== "number" ||
      item.quantity < 1 ||
      !Number.isInteger(item.quantity)
    ) {
      return NextResponse.json(
        { error: "Each cart item must have a valid productId (string) and quantity (positive integer)." },
        { status: 400 }
      );
    }
    items.push({ productId: item.productId, quantity: item.quantity });
  }

  // ── 2. Build a server Supabase client with the request cookies ─────────────
  const cookieStore = await cookies();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (toSet) => {
        try {
          toSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Server component context — cookies may be read-only here, that's OK.
        }
      },
    },
  });

  // ── 3. Verify authentication ────────────────────────────────────────────────
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: "You must be signed in to place an order." },
      { status: 401 }
    );
  }

  const userId = user.id;

  // ── 4. Verify the address belongs to this user ─────────────────────────────
  const { data: address, error: addrError } = await supabase
    .from("addresses")
    .select("id, user_id")
    .eq("id", addressId)
    .eq("user_id", userId)   // RLS + explicit filter — double protection
    .single<AddressRow>();

  if (addrError || !address) {
    return NextResponse.json(
      { error: "Selected delivery address not found or does not belong to your account." },
      { status: 403 }
    );
  }

  // ── 5. Invoke atomic create_order RPC in PostgreSQL ──────────────────────
  // The PostgreSQL function independently:
  //   1. Verifies auth.uid() == p_user_id
  //   2. Verifies p_address_id belongs to p_user_id
  //   3. Locks product rows (FOR UPDATE) to prevent race conditions
  //   4. Validates positive quantity and stock availability
  //   5. Fetches trusted live prices directly from public.products
  //   6. Decrements stock atomically
  //   7. Inserts orders and order_items records in a single transaction
  const { data: rpcResult, error: rpcError } = await supabase.rpc(
    "create_order",
    {
      p_user_id: userId,
      p_address_id: address.id,
      p_items: items.map((i) => ({
        product_id: i.productId,
        quantity: i.quantity,
      })),
    }
  );

  if (rpcError || !rpcResult) {
    console.error("[create_order RPC error]", rpcError);
    return NextResponse.json(
      {
        error:
          rpcError?.message ||
          "Failed to create your order. Please try again.",
      },
      { status: 400 }
    );
  }

  // rpcResult is the new order's UUID returned by the function
  const orderId: string = rpcResult as string;

  return NextResponse.json({ orderId }, { status: 201 });
}
