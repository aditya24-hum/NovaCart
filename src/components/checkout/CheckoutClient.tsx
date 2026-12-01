"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import { useAuth } from "@/context/AuthContext";
import { createClient } from "@/lib/supabase/client";
import { formatCurrency } from "@/lib/utils";
import { Address } from "@/types";
import {
  MapPin,
  ShoppingBag,
  ShieldCheck,
  Truck,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  Plus,
  Loader2,
  Star,
} from "lucide-react";

export default function CheckoutClient() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const { cart, clearCart, cartSubtotal } = useStore();
  const supabase = useMemo(() => createClient(), []);

  // ── Address state ──────────────────────────────────────────────────────────
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [addressLoading, setAddressLoading] = useState(true);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);

  // ── Submission state ───────────────────────────────────────────────────────
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [orderPlaced, setOrderPlaced] = useState(false);

  // ── Totals ─────────────────────────────────────────────────────────────────
  const shipping = cartSubtotal >= 999 || cartSubtotal === 0 ? 0 : 99;
  const total = cartSubtotal + shipping;
  const totalItems = cart.reduce((n, i) => n + i.quantity, 0);

  // ── Redirect unauthenticated users ─────────────────────────────────────────
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login?redirect=/checkout");
    }
  }, [user, authLoading, router]);

  // ── Redirect if cart is empty (only if order is not being placed/confirmed) ──
  useEffect(() => {
    if (!authLoading && !orderPlaced && !isSubmitting && cart.length === 0) {
      router.push("/cart");
    }
  }, [cart, authLoading, orderPlaced, isSubmitting, router]);

  // ── Fetch saved delivery addresses ─────────────────────────────────────────
  useEffect(() => {
    if (!user) return;

    (async () => {
      setAddressLoading(true);
      const { data, error } = await supabase
        .from("addresses")
        .select("*")
        .eq("user_id", user.id)
        .order("is_default", { ascending: false })
        .order("created_at", { ascending: false });

      if (!error && data) {
        setAddresses(data as Address[]);
        // Pre-select the default address
        const def = data.find((a: Address) => a.is_default);
        if (def) setSelectedAddressId(def.id);
        else if (data.length > 0) setSelectedAddressId(data[0].id);
      }
      setAddressLoading(false);
    })();
  }, [user, supabase]);

  // ── Place order ────────────────────────────────────────────────────────────
  const handlePlaceOrder = async () => {
    setSubmitError(null);

    if (!selectedAddressId) {
      setSubmitError("Please select a delivery address before placing your order.");
      return;
    }
    if (cart.length === 0) {
      setSubmitError("Your cart is empty.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/orders/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          addressId: selectedAddressId,
          cartItems: cart.map((item) => ({
            productId: item.product.id,
            quantity: item.quantity,
          })),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result?.orderId) {
        setSubmitError(result?.error || "Failed to create order. Please try again.");
        setIsSubmitting(false);
        return;
      }

      // Mark order as created so the empty-cart watcher does NOT redirect to /cart
      setOrderPlaced(true);
      // Cart is intentionally retained here — it will be cleared only upon successful payment
      router.push(`/checkout/payment/${result.orderId}`);
    } catch {
      setSubmitError("Network error. Please check your connection and try again.");
      setIsSubmitting(false);
    }
  };

  // ── Loading skeletons ───────────────────────────────────────────────────────
  if (authLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-20 text-center text-sm text-neutral-400">
        Loading your checkout…
      </div>
    );
  }

  if (!user) return null; // redirect in progress

  // ─────────────────────────────────────────────────────────────────────────────
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* ── Page Header ─────────────────────────────────────────────────────── */}
      <div className="mb-8">
        <Link
          href="/cart"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-neutral-900 transition-colors mb-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Cart
        </Link>
        <div>
          <span className="text-xs uppercase tracking-wider font-semibold text-neutral-400">
            Step 2 of 2
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight mt-1">
            Checkout
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 mt-1">
            Review your order and select a delivery address to complete your purchase.
          </p>
        </div>
      </div>

      {/* ── Main 2-column layout ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">

        {/* ── LEFT: Delivery Address ──────────────────────────────────────────── */}
        <div className="lg:col-span-7 space-y-6">

          {/* Section heading */}
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-neutral-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-neutral-600" />
              Delivery Address
            </h2>
            <Link
              href="/account/addresses"
              className="text-xs font-semibold text-neutral-500 hover:text-neutral-900 transition-colors flex items-center gap-1"
            >
              <Plus className="w-3 h-3" />
              Manage addresses
            </Link>
          </div>

          {/* Address cards */}
          {addressLoading ? (
            <div className="space-y-3">
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className="h-24 rounded-2xl bg-neutral-100 animate-pulse"
                />
              ))}
            </div>
          ) : addresses.length === 0 ? (
            <div className="p-8 rounded-2xl border-2 border-dashed border-neutral-200 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center mx-auto text-neutral-400">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-bold text-neutral-800">No saved addresses</p>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Add a delivery address before placing your order.
                </p>
              </div>
              <Link
                href="/account/addresses"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-neutral-950 text-white text-xs font-semibold hover:bg-neutral-800 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Delivery Address
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {addresses.map((addr) => {
                const isSelected = selectedAddressId === addr.id;
                return (
                  <button
                    key={addr.id}
                    onClick={() => setSelectedAddressId(addr.id)}
                    className={`w-full text-left p-5 rounded-2xl border-2 transition-all ${
                      isSelected
                        ? "border-neutral-900 bg-white shadow-md ring-1 ring-neutral-900/10"
                        : "border-neutral-200/80 bg-white hover:border-neutral-300 shadow-sm"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {/* Radio indicator */}
                      <div
                        className={`mt-0.5 w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${
                          isSelected
                            ? "border-neutral-900 bg-neutral-900"
                            : "border-neutral-300"
                        }`}
                      >
                        {isSelected && (
                          <div className="w-1.5 h-1.5 rounded-full bg-white" />
                        )}
                      </div>

                      {/* Address details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-bold text-neutral-900">
                            {addr.full_name}
                          </span>
                          {addr.is_default && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-neutral-900 text-white text-[9px] font-bold uppercase tracking-wider">
                              <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                              Default
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-neutral-600 leading-relaxed">
                          {addr.address_line1}
                          {addr.address_line2 ? `, ${addr.address_line2}` : ""}
                        </p>
                        <p className="text-xs text-neutral-600 font-medium mt-0.5">
                          {addr.city}, {addr.state} — {addr.postal_code}
                        </p>
                        <p className="text-xs text-neutral-400 mt-0.5">{addr.country}</p>
                        <p className="text-xs text-neutral-500 mt-1 font-medium">
                          📱 {addr.phone}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* ── Order Items Preview ─────────────────────────────────────────── */}
          <div className="pt-4">
            <h2 className="text-base font-bold text-neutral-900 flex items-center gap-2 mb-4">
              <ShoppingBag className="w-4 h-4 text-neutral-600" />
              Order Items
              <span className="text-xs font-normal text-neutral-400">
                ({totalItems} {totalItems === 1 ? "item" : "items"})
              </span>
            </h2>

            <div className="space-y-3">
              {cart.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-neutral-100 shadow-sm"
                >
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-neutral-50 flex-shrink-0 border border-neutral-100">
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-neutral-900 line-clamp-1">
                      {product.name}
                    </p>
                    <p className="text-[11px] text-neutral-500 mt-0.5">
                      {formatCurrency(product.price)} × {quantity}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-neutral-900 flex-shrink-0">
                    {formatCurrency(product.price * quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── RIGHT: Order Summary + Place Order ─────────────────────────────── */}
        <div className="lg:col-span-5">
          <div className="bg-neutral-50/70 p-6 sm:p-7 rounded-3xl border border-neutral-200/80 space-y-6 lg:sticky lg:top-28">
            <h3 className="text-base font-bold text-neutral-900 tracking-tight pb-3 border-b border-neutral-200">
              Order Summary
            </h3>

            {/* Line items */}
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-neutral-600">
                <span>
                  Subtotal ({totalItems}{" "}
                  {totalItems === 1 ? "item" : "items"})
                </span>
                <span className="font-semibold text-neutral-900">
                  {formatCurrency(cartSubtotal)}
                </span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span className="flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-neutral-400" />
                  Shipping
                </span>
                <span className="font-semibold text-neutral-900">
                  {shipping === 0 ? (
                    <span className="text-emerald-600 font-bold">FREE</span>
                  ) : (
                    formatCurrency(shipping)
                  )}
                </span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span>Taxes &amp; GST</span>
                <span className="text-xs text-neutral-400">Included in prices</span>
              </div>
            </div>

            {/* Total */}
            <div className="pt-4 border-t border-neutral-200 flex justify-between items-baseline">
              <div>
                <span className="text-base font-extrabold text-neutral-900">
                  Total
                </span>
                <p className="text-[11px] text-neutral-400">Amount payable</p>
              </div>
              <span className="text-2xl font-extrabold text-neutral-900">
                {formatCurrency(total)}
              </span>
            </div>

            {/* Error message */}
            {submitError && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                <span>{submitError}</span>
              </div>
            )}

            {/* Free shipping notice */}
            {shipping > 0 && (
              <p className="text-[11px] text-neutral-500 text-center">
                Add{" "}
                <span className="font-bold text-neutral-700">
                  {formatCurrency(999 - cartSubtotal)}
                </span>{" "}
                more for free shipping
              </p>
            )}

            {/* Place Order button */}
            <button
              onClick={handlePlaceOrder}
              disabled={
                isSubmitting ||
                addresses.length === 0 ||
                !selectedAddressId ||
                cart.length === 0
              }
              className="w-full py-4 rounded-xl bg-neutral-950 hover:bg-neutral-800 disabled:bg-neutral-300 disabled:cursor-not-allowed text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-neutral-950/10 transition-all active:scale-98"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Placing your order…</span>
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  <span>Place Order</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {/* Guarantees */}
            <div className="space-y-2 text-[11px] text-neutral-500 pt-1">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-neutral-400 flex-shrink-0" />
                <span>256-bit SSL encrypted — your data is safe</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-3.5 h-3.5 text-neutral-400 flex-shrink-0" />
                <span>Estimated delivery: 3–5 business days</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
