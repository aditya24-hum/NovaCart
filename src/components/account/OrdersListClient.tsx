"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import { createClient } from "@/lib/supabase/client";
import { formatCurrency } from "@/lib/utils";
import { Order, OrderItem } from "@/types";
import {
  Package,
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ExternalLink,
  CreditCard,
} from "lucide-react";

interface OrderItemWithProduct extends OrderItem {
  products?: {
    images: string[] | null;
    slug: string;
  } | null;
}

interface OrderWithDetails extends Order {
  order_items: OrderItemWithProduct[];
}

export default function OrdersListClient() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const supabase = useMemo(() => createClient(), []);

  const [orders, setOrders] = useState<OrderWithDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // ── 1. Auth Guard ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login?redirect=/account/orders");
    }
  }, [user, authLoading, router]);

  // ── 2. Fetch Orders ────────────────────────────────────────────────────────
  const fetchOrders = async () => {
    if (!user) return;

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const { data, error } = await supabase
        .from("orders")
        .select(`
          *,
          order_items (
            *,
            products (
              images,
              slug
            )
          )
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        throw error;
      }

      setOrders((data as unknown as OrderWithDetails[]) || []);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : (err as { message?: string })?.message ||
            "Failed to load your orders. Please check your connection.";
      setErrorMsg(message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchOrders();
    }
  }, [user]);

  // ── Status Badge Helpers ───────────────────────────────────────────────────
  const renderStatusBadge = (status: string) => {
    const s = status.toLowerCase();
    if (s === "confirmed" || s === "delivered") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold border border-emerald-200">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
      );
    }
    if (s === "shipped") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-[11px] font-bold border border-blue-200">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
          Shipped
        </span>
      );
    }
    if (s === "cancelled") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 text-[11px] font-bold border border-rose-200">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
          Cancelled
        </span>
      );
    }
    // Pending / Default
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-[11px] font-bold border border-amber-200">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
        {status ? status.charAt(0).toUpperCase() + status.slice(1) : "Pending"}
      </span>
    );
  };

  const renderPaymentBadge = (paymentStatus?: string | null) => {
    const ps = (paymentStatus || "pending").toLowerCase();
    if (ps === "paid") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-neutral-900 text-white text-[10px] font-bold tracking-wide uppercase">
          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
          <span>Paid</span>
        </span>
      );
    }
    if (ps === "failed") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-bold tracking-wide uppercase">
          <XCircle className="w-3 h-3 text-rose-600" />
          <span>Failed</span>
        </span>
      );
    }
    if (ps === "cancelled") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-600 text-[10px] font-bold tracking-wide uppercase">
          <RotateCcw className="w-3 h-3 text-neutral-500" />
          <span>Cancelled</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold tracking-wide uppercase">
        <Clock className="w-3 h-3 text-amber-600" />
        <span>Payment Pending</span>
      </span>
    );
  };

  // ── Skeletons / Initial Loading ────────────────────────────────────────────
  if (authLoading || (isLoading && orders.length === 0 && !errorMsg)) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="space-y-4 mb-8">
          <div className="h-4 w-32 bg-neutral-200 rounded animate-pulse" />
          <div className="h-9 w-48 bg-neutral-200 rounded-xl animate-pulse" />
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="bg-white rounded-3xl p-6 border border-neutral-200/80 shadow-sm space-y-4"
            >
              <div className="flex justify-between items-center pb-4 border-b border-neutral-100">
                <div className="h-5 w-40 bg-neutral-200 rounded animate-pulse" />
                <div className="h-6 w-24 bg-neutral-200 rounded-full animate-pulse" />
              </div>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-neutral-100 rounded-xl animate-pulse" />
                <div className="space-y-2 flex-1">
                  <div className="h-4 w-1/3 bg-neutral-200 rounded animate-pulse" />
                  <div className="h-3 w-1/4 bg-neutral-100 rounded animate-pulse" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* ── Breadcrumb & Header ─────────────────────────────────────────────── */}
      <div className="mb-6">
        <Link
          href="/account"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-neutral-900 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Account Dashboard</span>
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-8 border-b border-neutral-100 gap-4 mb-8">
        <div>
          <span className="text-xs uppercase tracking-wider font-semibold text-neutral-400">
            Purchase History
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight mt-1">
            My Orders
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 mt-1">
            Track, review, and manage all your NovaCart orders and invoices.
          </p>
        </div>

        {orders.length > 0 && (
          <div className="text-xs font-semibold text-neutral-600 bg-neutral-100 px-3.5 py-1.5 rounded-full self-start sm:self-auto">
            {orders.length} {orders.length === 1 ? "Order Placed" : "Orders Placed"}
          </div>
        )}
      </div>

      {/* ── Error Banner ────────────────────────────────────────────────────── */}
      {errorMsg && (
        <div className="mb-8 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button
            onClick={fetchOrders}
            className="px-3 py-1.5 rounded-xl bg-white border border-rose-200 text-rose-700 font-semibold text-xs hover:bg-rose-50 transition-colors self-start sm:self-auto cursor-pointer"
          >
            Retry Loading
          </button>
        </div>
      )}

      {/* ── Empty State ─────────────────────────────────────────────────────── */}
      {!isLoading && orders.length === 0 && !errorMsg && (
        <div className="py-20 text-center bg-white rounded-3xl border border-dashed border-neutral-200 p-8 space-y-4 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center mx-auto text-neutral-400">
            <Package className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-neutral-900">
              No orders found
            </h3>
            <p className="text-xs sm:text-sm text-neutral-500 max-w-sm mx-auto">
              You haven&apos;t placed any orders yet. Explore our curated collections
              of precision acoustics and lifestyle gear.
            </p>
          </div>
          <div className="pt-2">
            <Link
              href="/products"
              className="px-6 py-3 rounded-xl bg-neutral-950 text-white text-xs font-semibold hover:bg-neutral-800 transition-colors inline-flex items-center gap-2"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Explore Products</span>
            </Link>
          </div>
        </div>
      )}

      {/* ── Orders List ─────────────────────────────────────────────────────── */}
      <div className="space-y-6">
        {orders.map((order) => {
          const shortId = order.id.slice(0, 8).toUpperCase();
          const orderDate = new Date(order.created_at).toLocaleDateString(
            "en-IN",
            {
              day: "numeric",
              month: "short",
              year: "numeric",
            }
          );
          const totalUnits = order.order_items?.reduce(
            (acc, it) => acc + it.quantity,
            0
          );

          return (
            <div
              key={order.id}
              className="bg-white rounded-3xl border border-neutral-200/80 shadow-sm overflow-hidden hover:border-neutral-300 transition-all duration-200"
            >
              {/* Order Card Header */}
              <div className="bg-neutral-50/70 p-5 sm:px-7 sm:py-4 border-b border-neutral-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 block">
                      Order Placed
                    </span>
                    <span className="font-bold text-neutral-800">
                      {orderDate}
                    </span>
                  </div>

                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 block">
                      Order ID
                    </span>
                    <span className="font-mono font-bold text-neutral-900">
                      #{shortId}
                    </span>
                  </div>

                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 block">
                      Total Amount
                    </span>
                    <span className="font-bold text-neutral-950">
                      {formatCurrency(order.total_amount)}
                    </span>
                  </div>
                </div>

                {/* Status Badges */}
                <div className="flex items-center gap-2">
                  {renderStatusBadge(order.status)}
                  {renderPaymentBadge(order.payment_status)}
                </div>
              </div>

              {/* Order Items Preview */}
              <div className="p-5 sm:p-7 space-y-4">
                <div className="divide-y divide-neutral-100">
                  {order.order_items.map((item) => {
                    const firstImage =
                      item.products?.images?.[0] || null;
                    const productSlug = item.products?.slug;

                    return (
                      <div
                        key={item.id}
                        className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3.5 sm:gap-4 flex-1 min-w-0">
                          {/* Product Thumbnail */}
                          <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-neutral-100 overflow-hidden flex-shrink-0 border border-neutral-200/70 flex items-center justify-center">
                            {firstImage ? (
                              <Image
                                src={firstImage}
                                alt={item.product_name}
                                fill
                                sizes="64px"
                                className="object-cover"
                              />
                            ) : (
                              <Package className="w-6 h-6 text-neutral-400" />
                            )}
                          </div>

                          {/* Product Info */}
                          <div className="flex-1 min-w-0">
                            {productSlug ? (
                              <Link
                                href={`/products/${productSlug}`}
                                className="text-xs sm:text-sm font-bold text-neutral-900 hover:text-neutral-600 transition-colors line-clamp-1"
                              >
                                {item.product_name}
                              </Link>
                            ) : (
                              <p className="text-xs sm:text-sm font-bold text-neutral-900 line-clamp-1">
                                {item.product_name}
                              </p>
                            )}
                            <p className="text-[11px] text-neutral-500 mt-0.5">
                              Qty:{" "}
                              <span className="font-semibold text-neutral-700">
                                {item.quantity}
                              </span>{" "}
                              × {formatCurrency(item.product_price)}
                            </p>
                          </div>
                        </div>

                        {/* Item Total */}
                        <div className="text-right flex-shrink-0">
                          <span className="text-xs sm:text-sm font-bold text-neutral-900">
                            {formatCurrency(
                              item.product_price * item.quantity
                            )}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Card Footer Actions */}
                <div className="pt-4 border-t border-neutral-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-xs text-neutral-500">
                    <span>
                      Contains {totalUnits} {totalUnits === 1 ? "item" : "items"}
                    </span>
                    {order.payment_id && (
                      <span className="ml-2 font-mono text-[10px] text-neutral-400">
                        (Ref: {order.payment_id})
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {/* If payment is still pending, provide quick link to complete demo payment */}
                    {order.payment_status === "pending" && (
                      <Link
                        href={`/checkout/payment/${order.id}`}
                        className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-neutral-950 text-xs font-bold transition-colors inline-flex items-center gap-1.5"
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>Complete Demo Payment</span>
                      </Link>
                    )}

                    {/* View Details Link */}
                    <Link
                      href={`/account/orders/${order.id}`}
                      className="px-4 py-2 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
                    >
                      <span>View Order Details</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
