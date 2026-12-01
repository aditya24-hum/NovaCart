"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { formatCurrency } from "@/lib/utils";
import { Order, OrderItem } from "@/types";
import {
  CheckCircle,
  ShoppingBag,
  MapPin,
  ArrowRight,
  Package,
  Sparkles,
  Home,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";

interface Props {
  orderId: string;
}

interface OrderWithItems extends Order {
  order_items: OrderItem[];
}

export default function OrderConfirmedClient({ orderId }: Props) {
  const { user, isLoading: authLoading } = useAuth();
  const supabase = useMemo(() => createClient(), []);
  const [order, setOrder] = useState<OrderWithItems | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderId || authLoading) return;

    if (!user) {
      setError("Please sign in to view your order confirmation.");
      setIsLoading(false);
      return;
    }

    (async () => {
      setIsLoading(true);
      const { data, error: fetchError } = await supabase
        .from("orders")
        .select("*, order_items(*)")
        .eq("id", orderId)
        .eq("user_id", user.id)
        .single();

      if (fetchError || !data) {
        setError("Could not load your order details. Please check your account dashboard.");
      } else {
        setOrder(data as OrderWithItems);
      }
      setIsLoading(false);
    })();
  }, [orderId, user, authLoading, supabase]);

  // ── Loading ────────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="max-w-lg w-full mx-auto text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center mx-auto animate-pulse">
          <Package className="w-8 h-8 text-neutral-400" />
        </div>
        <p className="text-sm text-neutral-500">Loading your order confirmation…</p>
      </div>
    );
  }

  // ── Error ──────────────────────────────────────────────────────────────────
  if (error || !order) {
    return (
      <div className="max-w-lg w-full mx-auto bg-white p-8 rounded-3xl border border-neutral-200/80 shadow-sm text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center mx-auto">
          <Package className="w-7 h-7" />
        </div>
        <div>
          <h1 className="text-xl font-extrabold text-neutral-900">
            Order Reference: {orderId.slice(0, 8).toUpperCase()}
          </h1>
          <p className="text-sm text-neutral-500 mt-2 leading-relaxed">
            {error || "Your order was placed, but we couldn't load the details right now."}
          </p>
        </div>
        <Link
          href="/account"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-neutral-950 text-white text-sm font-semibold hover:bg-neutral-800 transition-colors"
        >
          <span>View My Account</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  // ── Success ────────────────────────────────────────────────────────────────
  const shortId = order.id.slice(0, 8).toUpperCase();

  return (
    <div className="max-w-2xl w-full mx-auto space-y-6">
      {/* Hero confirmation card */}
      <div className="bg-white p-8 sm:p-10 rounded-3xl border border-neutral-200/80 shadow-sm text-center space-y-5">
        {/* Success icon */}
        <div className="relative mx-auto w-20 h-20">
          <div className="absolute inset-0 rounded-full bg-emerald-100 animate-ping opacity-30" />
          <div className="relative w-20 h-20 rounded-full bg-emerald-50 flex items-center justify-center">
            <CheckCircle className="w-10 h-10 text-emerald-600" />
          </div>
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-900 text-neutral-100 text-xs font-bold">
            <Sparkles className="w-3 h-3 text-amber-400" />
            Order Confirmed
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-950 tracking-tight">
            Thank you for your order!
          </h1>
          <p className="text-sm text-neutral-500 leading-relaxed max-w-sm mx-auto">
            Your order has been placed and is being processed. You&apos;ll receive
            updates as your package makes its way to you.
          </p>
        </div>

        {/* Order ID badge */}
        <div className="inline-block bg-neutral-50 border border-neutral-200 rounded-2xl px-5 py-3">
          <p className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
            Order ID
          </p>
          <p className="text-xl font-extrabold text-neutral-900 font-mono tracking-wide mt-0.5">
            #{shortId}
          </p>
          <p className="text-[10px] text-neutral-400 mt-1 font-mono break-all">
            {order.id}
          </p>
        </div>

        {/* Status pill & payment reference */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
          </span>

          {order.payment_status && (
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${
                order.payment_status === "paid"
                  ? "bg-neutral-900 text-white border-neutral-900"
                  : "bg-amber-50 text-amber-700 border-amber-200"
              }`}
            >
              <span>Payment: {order.payment_status.toUpperCase()}</span>
            </span>
          )}

          {order.payment_id && (
            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-neutral-100 text-neutral-600 font-mono text-[11px] border border-neutral-200">
              Ref: {order.payment_id}
            </span>
          )}
        </div>
      </div>

      {/* Order breakdown */}
      <div className="bg-white p-6 sm:p-7 rounded-3xl border border-neutral-200/80 shadow-sm space-y-5">
        <h2 className="text-sm font-bold text-neutral-900 flex items-center gap-2 pb-3 border-b border-neutral-100">
          <ShoppingBag className="w-4 h-4 text-neutral-600" />
          Items Ordered
        </h2>

        <div className="space-y-3">
          {order.order_items.map((item) => {
            const lineTotal = Number(item.product_price) * item.quantity;
            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-4 text-sm"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-neutral-900 line-clamp-1">
                    {item.product_name}
                  </p>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    {formatCurrency(item.product_price)} × {item.quantity}
                  </p>
                </div>
                <span className="font-bold text-neutral-900 flex-shrink-0">
                  {formatCurrency(lineTotal)}
                </span>
              </div>
            );
          })}
        </div>

        {/* Totals */}
        <div className="pt-4 border-t border-neutral-100 space-y-2 text-sm">
          <div className="flex justify-between text-neutral-600">
            <span>Items Subtotal</span>
            <span className="font-semibold text-neutral-900">
              {formatCurrency(
                order.order_items.reduce(
                  (sum, item) => sum + Number(item.product_price) * item.quantity,
                  0
                )
              )}
            </span>
          </div>
          <div className="flex justify-between text-neutral-900 text-base font-extrabold pt-2 border-t border-neutral-100">
            <span>Total Amount</span>
            <span>{formatCurrency(order.total_amount)}</span>
          </div>
        </div>
      </div>

      {/* CTA buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Link
          href="/products"
          className="flex items-center justify-center gap-2 py-3.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white text-sm font-semibold transition-colors shadow-sm"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Continue Shopping</span>
        </Link>
        <Link
          href="/account"
          className="flex items-center justify-center gap-2 py-3.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-900 text-sm font-semibold transition-colors"
        >
          <Home className="w-4 h-4" />
          <span>My Account</span>
        </Link>
      </div>

      {/* Delivery note */}
      <div className="flex items-start gap-3 p-4 rounded-2xl bg-neutral-50 border border-neutral-100 text-xs text-neutral-600">
        <MapPin className="w-4 h-4 text-neutral-400 flex-shrink-0 mt-0.5" />
        <span>
          Estimated delivery: <strong className="text-neutral-800">3–5 business days.</strong>{" "}
          Tracking information will be available in your account once the order is shipped.
        </span>
      </div>
    </div>
  );
}
