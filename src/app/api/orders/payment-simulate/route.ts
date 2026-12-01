import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * POST /api/orders/payment-simulate
 *
 * Secure server-side endpoint for NovaCart's simulated payment gateway.
 *
 * Expected Request Body:
 *   {
 *     "orderId": "UUID",
 *     "action": "success" | "failed" | "cancelled"
 *   }
 *
 * Security & Design:
 *   1. Authenticates using existing Supabase SSR server client (`supabase.auth.getUser()`).
 *   2. Rejects unauthenticated requests with HTTP 401.
 *   3. Validates orderId format (UUID regex) and action string. Rejects invalid input with HTTP 400.
 *   4. Never accepts client-provided payment IDs. Payment reference is generated securely inside PostgreSQL.
 *   5. Calls the PostgreSQL RPC function `process_simulated_payment(p_order_id, p_user_id, p_action)`.
 *   6. Uses standard publishable/anon key with user session cookies — no service-role key is exposed.
 */

// UUID v4 format validation regex
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const ALLOWED_ACTIONS = ["success", "failed", "cancelled"] as const;
type PaymentAction = (typeof ALLOWED_ACTIONS)[number];

export async function POST(request: NextRequest) {
  // ── 1. Parse request body ─────────────────────────────────────────────────
  let body: { orderId?: unknown; action?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const { orderId, action } = body;

  // ── 2. Validate input fields ──────────────────────────────────────────────
  if (typeof orderId !== "string" || !UUID_REGEX.test(orderId.trim())) {
    return NextResponse.json(
      { error: "Invalid or missing 'orderId'. Must be a valid UUID." },
      { status: 400 }
    );
  }

  if (
    typeof action !== "string" ||
    !ALLOWED_ACTIONS.includes(action.trim().toLowerCase() as PaymentAction)
  ) {
    return NextResponse.json(
      {
        error:
          "Invalid or missing 'action'. Allowed values are: 'success', 'failed', 'cancelled'.",
      },
      { status: 400 }
    );
  }

  const sanitizedOrderId = orderId.trim();
  const sanitizedAction = action.trim().toLowerCase() as PaymentAction;

  // ── 3. Authenticate the customer via Supabase SSR client ───────────────────
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: "Authentication required. Please sign in to process payment." },
      { status: 401 }
    );
  }

  // ── 4. Invoke trusted PostgreSQL RPC function ──────────────────────────────
  // The PostgreSQL function verifies ownership, locks the row, validates pending status,
  // generates payment reference internally (on success), or atomically restores stock (on fail/cancel).
  const { data: rpcResult, error: rpcError } = await supabase.rpc(
    "process_simulated_payment",
    {
      p_order_id: sanitizedOrderId,
      p_user_id: user.id,
      p_action: sanitizedAction,
    }
  );

  // ── 5. Handle RPC transport/database execution errors ──────────────────────
  if (rpcError) {
    console.error("[process_simulated_payment RPC error]:", rpcError);
    return NextResponse.json(
      {
        error:
          rpcError.message ||
          "A database error occurred while processing the simulated payment.",
      },
      { status: 500 }
    );
  }

  // ── 6. Handle JSONB application-level logic errors returned by the function ──
  // The function returns { "success": false, "error": "..." } when invariants fail.
  if (!rpcResult || typeof rpcResult !== "object" || rpcResult.success !== true) {
    const errorMessage =
      (rpcResult as { error?: string })?.error ||
      "Unable to process simulated payment for this order.";

    // Determine appropriate status code based on common failure reasons
    const statusCode =
      errorMessage.toLowerCase().includes("unauthorized")
        ? 403
        : errorMessage.toLowerCase().includes("not found")
        ? 404
        : 400;

    return NextResponse.json({ error: errorMessage }, { status: statusCode });
  }

  // ── 7. Return successful payment result ────────────────────────────────────
  return NextResponse.json(rpcResult, { status: 200 });
}
