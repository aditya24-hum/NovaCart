"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
import { formatCurrency } from "@/lib/utils";
import { Order, OrderItem } from "@/types";
import {
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RotateCcw,
  ShoppingBag,
  ArrowRight,
  Loader2,
  Lock,
  Sparkles,
} from "lucide-react";

interface Props {
  orderId: string;
}

interface OrderWithItems extends Order {
  order_items: OrderItem[];
}

export default function SimulatedPaymentClient({ orderId }: Props) {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const { clearCart } = useStore();
  const supabase = useMemo(() => createClient(), []);

  // ── Order State ────────────────────────────────────────────────────────────
  const [order, setOrder] = useState<OrderWithItems | null>(null);
  const [loadingOrder, setLoadingOrder] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // ── Processing State ───────────────────────────────────────────────────────
  const [isProcessing, setIsProcessing] = useState(false);
  const [actionProcessing, setActionProcessing] = useState<
    "success" | "failed" | "cancelled" | null
  >(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resultStatus, setResultStatus] = useState<"failed" | "cancelled" | null>(
    null
  );

  // ── 1. Fetch & Validate Order ──────────────────────────────────────────────
  useEffect(() => {
    if (!orderId || authLoading) return;

    if (!user) {
      router.push(`/login?redirect=/checkout/payment/${orderId}`);
      return;
    }

    (async () => {
      setLoadingOrder(true);
      setFetchError(null);

      const { data, error } = await supabase
        .from("orders")
        .select("*, order_items(*)")
        .eq("id", orderId)
        .eq("user_id", user.id)
        .single();

      if (error || !data) {
        setFetchError("Order not found or you do not have permission to view it.");
        setLoadingOrder(false);
        return;
      }

      const fetchedOrder = data as OrderWithItems;

      // If already paid, navigate directly to confirmation
      if (fetchedOrder.payment_status === "paid") {
        router.replace(`/order-confirmed/${orderId}`);
        return;
      }

      // If already finalized as failed/cancelled
      if (
        fetchedOrder.payment_status === "failed" ||
        fetchedOrder.payment_status === "cancelled"
      ) {
        setResultStatus(fetchedOrder.payment_status);
      }

      setOrder(fetchedOrder);
      setLoadingOrder(false);
    })();
  }, [orderId, user, authLoading, router, supabase]);

  // ── 2. Handle Payment Simulation Actions ────────────────────────────────────
  const handlePaymentAction = async (action: "success" | "failed" | "cancelled") => {
    if (isProcessing || !order) return;

    setIsProcessing(true);
    setActionProcessing(action);
    setErrorMsg(null);

    try {
      const response = await fetch("/api/orders/payment-simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: order.id,
          action,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setErrorMsg(result?.error || "Payment simulation failed. Please try again.");
        setIsProcessing(false);
        setActionProcessing(null);
        return;
      }

      // Handle outcomes
      if (action === "success") {
        // Clear customer cart ONLY on successful payment
        clearCart();
        router.push(`/order-confirmed/${order.id}`);
      } else {
        // For failed or cancelled, retain cart and show appropriate message
        setResultStatus(action);
        setIsProcessing(false);
        setActionProcessing(null);
      }
    } catch {
      setErrorMsg("Network error occurred. Please check your connection.");
      setIsProcessing(false);
      setActionProcessing(null);
    }
  };

  // ── Loading Skeleton ───────────────────────────────────────────────────────
  if (authLoading || loadingOrder) {
    return (
      <div className="max-w-lg w-full mx-auto text-center space-y-4 py-16">
        <div className="w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center mx-auto animate-pulse">
          <CreditCard className="w-8 h-8 text-neutral-400" />
        </div>
        <p className="text-sm text-neutral-500">Connecting to simulated gateway…</p>
      </div>
    );
  }

  // ── Error State (Invalid order / Unauthorized) ─────────────────────────────
  if (fetchError || !order) {
    return (
      <div className="max-w-md w-full mx-auto bg-white p-8 sm:p-10 rounded-3xl border border-neutral-200/80 shadow-sm text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
          <XCircle className="w-7 h-7" />
        </div>
        <div className="space-y-1">
          <h1 className="text-xl font-bold text-neutral-900">Order Unavailable</h1>
          <p className="text-xs text-neutral-500 leading-relaxed">
            {fetchError || "The requested order could not be loaded."}
          </p>
        </div>
        <Link
          href="/cart"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-neutral-950 text-white text-xs font-semibold hover:bg-neutral-800 transition-colors"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Return to Cart</span>
        </Link>
      </div>
    );
  }

  // ── Terminal Result States (Failed or Cancelled) ────────────────────────────
  if (resultStatus) {
    const isCancelled = resultStatus === "cancelled";
    return (
      <div className="max-w-lg w-full mx-auto bg-white p-8 sm:p-10 rounded-3xl border border-neutral-200/80 shadow-sm text-center space-y-6">
        <div
          className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto ${
            isCancelled ? "bg-neutral-100 text-neutral-600" : "bg-rose-50 text-rose-600"
          }`}
        >
          {isCancelled ? (
            <RotateCcw className="w-8 h-8" />
          ) : (
            <XCircle className="w-8 h-8" />
          )}
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-100 text-neutral-700 text-xs font-semibold">
            <span>Demo Gateway</span>
          </div>
          <h1 className="text-2xl font-extrabold text-neutral-950 tracking-tight">
            {isCancelled ? "Payment Cancelled" : "Payment Declined"}
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed max-w-sm mx-auto">
            {isCancelled
              ? "You cancelled the simulated transaction. Your reserved order has been released and your shopping cart has been kept intact."
              : "The simulated bank declined this demo transaction. Product inventory has been automatically restored."}
          </p>
        </div>

        {/* Order Reference Box */}
        <div className="bg-neutral-50 p-4 rounded-2xl border border-neutral-100 text-left space-y-1 text-xs">
          <div className="flex justify-between text-neutral-500">
            <span>Order Reference</span>
            <span className="font-mono font-bold text-neutral-800">
              #{order.id.slice(0, 8).toUpperCase()}
            </span>
          </div>
          <div className="flex justify-between text-neutral-500">
            <span>Payment Status</span>
            <span className="font-bold uppercase tracking-wider text-rose-600">
              {resultStatus}
            </span>
          </div>
          <div className="flex justify-between text-neutral-500">
            <span>Cart Status</span>
            <span className="font-medium text-emerald-600">Preserved in browser</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link
            href="/cart"
            className="flex-1 py-3.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors shadow-sm"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Return to Cart</span>
          </Link>
          <Link
            href="/checkout"
            className="flex-1 py-3.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-900 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <span>Try Checkout Again</span>
          </Link>
        </div>
      </div>
    );
  }

  // ── Active Payment Gateway Screen ──────────────────────────────────────────
  const shortOrderId = order.id.slice(0, 8).toUpperCase();
  const itemsCount =
    order.order_items?.reduce((total, i) => total + i.quantity, 0) || 0;

  return (
    <div className="max-w-xl w-full mx-auto space-y-6">
      {/* ── Demo Gateway Card ──────────────────────────────────────────────── */}
      <div className="bg-white rounded-3xl border border-neutral-200/90 shadow-xl overflow-hidden">
        {/* Gateway Header */}
        <div className="bg-neutral-950 text-white p-6 sm:p-7 relative overflow-hidden">
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center backdrop-blur-sm border border-white/10">
                <CreditCard className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold tracking-tight">NovaCart Pay</h2>
                  <span className="px-2 py-0.5 rounded-full bg-amber-400 text-neutral-950 text-[10px] font-extrabold uppercase tracking-wider">
                    DEMO MODE
                  </span>
                </div>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Simulated Gateway Sandbox
                </p>
              </div>
            </div>

            <div className="text-right">
              <p className="text-[11px] text-neutral-400 uppercase tracking-wider font-semibold">
                Amount to Pay
              </p>
              <p className="text-xl sm:text-2xl font-extrabold text-white mt-0.5">
                {formatCurrency(order.total_amount)}
              </p>
            </div>
          </div>

          {/* Background decoration */}
          <div className="absolute -right-8 -bottom-8 w-32 h-32 rounded-full bg-white/5 pointer-events-none" />
        </div>

        {/* Notice Banner */}
        <div className="bg-amber-50 border-b border-amber-200/70 px-6 py-3 flex items-center gap-2.5 text-xs text-amber-900">
          <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
          <span>
            <strong>Demo Mode:</strong> No real money will be charged. Choose an
            action below to test the complete order lifecycle.
          </span>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-7 space-y-6">
          {/* Order Snapshot */}
          <div className="bg-neutral-50 rounded-2xl p-4 border border-neutral-100 space-y-2 text-xs">
            <div className="flex justify-between text-neutral-500">
              <span>Order Reference</span>
              <span className="font-mono font-bold text-neutral-900">
                #{shortOrderId}
              </span>
            </div>
            <div className="flex justify-between text-neutral-500">
              <span>Total Items</span>
              <span className="font-semibold text-neutral-900">
                {itemsCount} {itemsCount === 1 ? "item" : "items"}
              </span>
            </div>
            <div className="flex justify-between text-neutral-500">
              <span>Customer ID</span>
              <span className="font-mono text-neutral-600">
                {user?.email || user?.id.slice(0, 8)}
              </span>
            </div>
          </div>

          {/* Error Message */}
          {errorMsg && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2.5">
              <XCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Simulation Action Buttons */}
          <div className="space-y-3 pt-2">
            <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              Select Simulated Action
            </p>

            {/* 1. Pay Successfully */}
            <button
              onClick={() => handlePaymentAction("success")}
              disabled={isProcessing}
              className="w-full py-4 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-sm flex items-center justify-between shadow-sm transition-all active:scale-[0.99] cursor-pointer"
            >
              <div className="flex items-center gap-3">
                {actionProcessing === "success" ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 text-emerald-100" />
                )}
                <div className="text-left">
                  <p className="leading-tight">
                    {actionProcessing === "success"
                      ? "Authorizing demo payment…"
                      : "Pay Successfully (Demo)"}
                  </p>
                  <p className="text-[11px] font-normal text-emerald-100 mt-0.5">
                    Simulate instant success & confirm order
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-emerald-200" />
            </button>

            {/* 2. Simulate Payment Failure */}
            <button
              onClick={() => handlePaymentAction("failed")}
              disabled={isProcessing}
              className="w-full py-3.5 px-5 rounded-2xl bg-neutral-50 hover:bg-rose-50 border border-neutral-200 hover:border-rose-300 disabled:opacity-50 text-neutral-800 hover:text-rose-700 font-semibold text-xs flex items-center justify-between transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                {actionProcessing === "failed" ? (
                  <Loader2 className="w-4 h-4 animate-spin text-rose-600" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-500" />
                )}
                <div className="text-left">
                  <p className="leading-tight">
                    {actionProcessing === "failed"
                      ? "Simulating bank failure…"
                      : "Simulate Payment Failure"}
                  </p>
                  <p className="text-[10px] font-normal text-neutral-400 mt-0.5">
                    Tests failure handling & inventory rollback
                  </p>
                </div>
              </div>
              <span className="text-[11px] text-neutral-400">Trigger Fail</span>
            </button>

            {/* 3. Cancel Payment */}
            <button
              onClick={() => handlePaymentAction("cancelled")}
              disabled={isProcessing}
              className="w-full py-3 px-5 rounded-2xl hover:bg-neutral-100 disabled:opacity-50 text-neutral-500 hover:text-neutral-900 font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {actionProcessing === "cancelled" ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RotateCcw className="w-3.5 h-3.5" />
              )}
              <span>
                {actionProcessing === "cancelled"
                  ? "Cancelling & releasing stock…"
                  : "Cancel Payment & Return to Cart"}
              </span>
            </button>
          </div>

          {/* Security & Sandbox Info */}
          <div className="pt-4 border-t border-neutral-100 flex items-center justify-between text-[11px] text-neutral-400">
            <div className="flex items-center gap-1.5">
              <Lock className="w-3 h-3 text-neutral-400" />
              <span>256-bit Sandbox Security</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-amber-500" />
              <span>Demo Portfolio Showcase</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
