"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import { createClient } from "@/lib/supabase/client";
import { formatCurrency } from "@/lib/utils";
import { Order, OrderItem, Address } from "@/types";
import {
  Package,
  ShoppingBag,
  ArrowLeft,
  MapPin,
  CreditCard,
  Clock,
  CheckCircle2,
  XCircle,
  RotateCcw,
  AlertCircle,
  Truck,
  ShieldCheck,
  Calendar,
  ExternalLink,
} from "lucide-react";

interface OrderItemWithProduct extends OrderItem {
  products?: {
    images: string[] | null;
    slug: string;
  } | null;
}

interface OrderDetails extends Order {
  order_items: OrderItemWithProduct[];
  address?: Address | null;
}

interface Props {
  orderId: string;
}

export default function OrderDetailsClient({ orderId }: Props) {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const supabase = useMemo(() => createClient(), []);

  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // ── 1. Auth Guard ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (!authLoading && !user) {
      router.push(`/login?redirect=/account/orders/${orderId}`);
    }
  }, [user, authLoading, router, orderId]);

  // ── 2. Fetch Order Details ─────────────────────────────────────────────────
  const fetchOrder = async () => {
    if (!user || !orderId) return;

    setIsLoading(true);
    setErrorMsg(null);

    try {
      // Query order with items, product info, and shipping address
      // RLS and eq("user_id", user.id) guarantee that only the owner can access it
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
          ),
          address:addresses (*)
        `)
        .eq("id", orderId)
        .eq("user_id", user.id)
        .single();

      if (error || !data) {
        throw new Error(
          error?.message ||
            "Order not found or you do not have permission to view this order."
        );
      }

      setOrder(data as unknown as OrderDetails);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : (err as { message?: string })?.message ||
            "Unable to retrieve order details. Please try again later.";
      setErrorMsg(message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user && orderId) {
      fetchOrder();
    }
  }, [user, orderId]);

  // ── Helpers ────────────────────────────────────────────────────────────────
  const renderStatusBadge = (status: string) => {
    const s = (status || "").toLowerCase();
    if (s === "confirmed" || s === "delivered") {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
      );
    }
    if (s === "shipped") {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
          Shipped
        </span>
      );
    }
    if (s === "cancelled") {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-bold border border-rose-200">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
          Cancelled
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-bold border border-amber-200">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
        {status ? status.charAt(0).toUpperCase() + status.slice(1) : "Pending"}
      </span>
    );
  };

  const renderPaymentBadge = (paymentStatus?: string | null) => {
    const ps = (paymentStatus || "pending").toLowerCase();
    if (ps === "paid") {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-900 text-white text-xs font-bold tracking-wide uppercase">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          <span>Paid</span>
        </span>
      );
    }
    if (ps === "failed") {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-bold tracking-wide uppercase">
          <XCircle className="w-3.5 h-3.5 text-rose-600" />
          <span>Failed</span>
        </span>
      );
    }
    if (ps === "cancelled") {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-100 text-neutral-600 text-xs font-bold tracking-wide uppercase">
          <RotateCcw className="w-3.5 h-3.5 text-neutral-500" />
          <span>Cancelled</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold tracking-wide uppercase">
        <Clock className="w-3.5 h-3.5 text-amber-600" />
        <span>Pending</span>
      </span>
    );
  };

  // ── Loading Skeleton ───────────────────────────────────────────────────────
  if (authLoading || (isLoading && !order && !errorMsg)) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="h-4 w-32 bg-neutral-200 rounded animate-pulse mb-6" />
        <div className="space-y-4 mb-8">
          <div className="h-8 w-64 bg-neutral-200 rounded-xl animate-pulse" />
          <div className="h-4 w-48 bg-neutral-100 rounded animate-pulse" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-neutral-200/80 shadow-sm h-64 animate-pulse" />
            <div className="bg-white rounded-3xl p-6 border border-neutral-200/80 shadow-sm h-48 animate-pulse" />
          </div>
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-neutral-200/80 shadow-sm h-48 animate-pulse" />
            <div className="bg-white rounded-3xl p-6 border border-neutral-200/80 shadow-sm h-48 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  // ── Error State / Not Found ────────────────────────────────────────────────
  if (errorMsg || !order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center mx-auto">
          <AlertCircle className="w-8 h-8" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-neutral-900 tracking-tight">
            Order Not Accessible
          </h1>
          <p className="text-sm text-neutral-500 mt-2 max-w-md mx-auto leading-relaxed">
            {errorMsg ||
              "This order either does not exist or does not belong to your account."}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            onClick={fetchOrder}
            className="px-5 py-2.5 rounded-xl border border-neutral-300 text-neutral-700 font-semibold text-xs hover:bg-neutral-50 transition-colors"
          >
            Retry
          </button>
          <Link
            href="/account/orders"
            className="px-5 py-2.5 rounded-xl bg-neutral-950 text-white font-semibold text-xs hover:bg-neutral-800 transition-colors inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to My Orders</span>
          </Link>
        </div>
      </div>
    );
  }

  // ── Loaded Order Details ───────────────────────────────────────────────────
  const shortId = order.id.slice(0, 8).toUpperCase();
  const orderDate = new Date(order.created_at).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const subtotal = order.order_items.reduce(
    (sum, item) => sum + Number(item.product_price) * item.quantity,
    0
  );
  const totalUnits = order.order_items.reduce(
    (acc, it) => acc + it.quantity,
    0
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* ── Breadcrumb Navigation ────────────────────────────────────────── */}
      <div className="mb-6">
        <Link
          href="/account/orders"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-neutral-900 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to My Orders</span>
        </Link>
      </div>

      {/* ── Header Bar ───────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-8 border-b border-neutral-100 gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-neutral-400 uppercase tracking-wider">
            <Calendar className="w-3.5 h-3.5" />
            <span>Placed on {orderDate}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-950 tracking-tight mt-1 flex items-center gap-3">
            <span>Order #{shortId}</span>
          </h1>
          <p className="text-[11px] font-mono text-neutral-400 mt-1 break-all">
            Reference UUID: {order.id}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {renderStatusBadge(order.status)}
          {renderPaymentBadge(order.payment_status)}
        </div>
      </div>

      {/* ── Pending Payment Alert (if applicable) ────────────────────────── */}
      {order.payment_status === "pending" && (
        <div className="mb-8 p-5 rounded-3xl bg-amber-50 border border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 flex items-center justify-center flex-shrink-0 text-amber-700">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-amber-900">
                Payment Awaiting Confirmation
              </h2>
              <p className="text-xs text-amber-700 mt-0.5">
                Complete your simulated transaction to confirm and finalize this order.
              </p>
            </div>
          </div>
          <Link
            href={`/checkout/payment/${order.id}`}
            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-neutral-950 text-xs font-bold transition-colors inline-flex items-center justify-center gap-2 shadow-sm self-start sm:self-auto"
          >
            <CreditCard className="w-4 h-4" />
            <span>Proceed to Payment Gateway</span>
          </Link>
        </div>
      )}

      {/* ── Main Content Grid ────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        {/* Left Column (Items & Delivery Timeline) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items Card */}
          <div className="bg-white rounded-3xl border border-neutral-200/80 shadow-sm p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
              <h2 className="text-base font-bold text-neutral-950 flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-neutral-500" />
                <span>Items in this Order ({totalUnits})</span>
              </h2>
            </div>

            <div className="divide-y divide-neutral-100">
              {order.order_items.map((item) => {
                const firstImage = item.products?.images?.[0] || null;
                const productSlug = item.products?.slug;
                const lineTotal = Number(item.product_price) * item.quantity;

                return (
                  <div
                    key={item.id}
                    className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      {/* Product Thumbnail */}
                      <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-neutral-100 overflow-hidden flex-shrink-0 border border-neutral-200/70 flex items-center justify-center">
                        {firstImage ? (
                          <Image
                            src={firstImage}
                            alt={item.product_name}
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                        ) : (
                          <Package className="w-7 h-7 text-neutral-400" />
                        )}
                      </div>

                      {/* Product Info */}
                      <div className="flex-1 min-w-0 space-y-1">
                        {productSlug ? (
                          <Link
                            href={`/products/${productSlug}`}
                            className="text-xs sm:text-sm font-bold text-neutral-900 hover:text-neutral-600 transition-colors line-clamp-2 inline-flex items-center gap-1 group"
                          >
                            <span>{item.product_name}</span>
                            <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-neutral-400 flex-shrink-0" />
                          </Link>
                        ) : (
                          <p className="text-xs sm:text-sm font-bold text-neutral-900 line-clamp-2">
                            {item.product_name}
                          </p>
                        )}
                        <p className="text-xs text-neutral-500">
                          Unit Price:{" "}
                          <span className="font-semibold text-neutral-800">
                            {formatCurrency(item.product_price)}
                          </span>
                        </p>
                        <p className="text-xs text-neutral-500">
                          Quantity:{" "}
                          <span className="font-semibold text-neutral-800">
                            {item.quantity}
                          </span>
                        </p>
                      </div>
                    </div>

                    {/* Item Total */}
                    <div className="text-right flex-shrink-0 pl-2">
                      <span className="text-xs sm:text-sm font-extrabold text-neutral-950 block">
                        {formatCurrency(lineTotal)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Delivery & Protection Note */}
          <div className="bg-neutral-50/70 rounded-3xl border border-neutral-200/80 p-6 flex items-start gap-4 text-xs text-neutral-600">
            <Truck className="w-5 h-5 text-neutral-500 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold text-neutral-900">
                Delivery & Tracking Status
              </p>
              <p className="leading-relaxed">
                Standard delivery timeline is 3–5 business days. Once your package is
                handed over to the carrier, real-time shipment updates will reflect here.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column (Shipping Address, Payment & Financial Summary) */}
        <div className="space-y-6">
          {/* Shipping Address Card */}
          <div className="bg-white rounded-3xl border border-neutral-200/80 shadow-sm p-6 space-y-4">
            <h2 className="text-sm font-bold text-neutral-900 flex items-center gap-2 pb-3 border-b border-neutral-100">
              <MapPin className="w-4 h-4 text-neutral-500" />
              <span>Shipping Address</span>
            </h2>

            {order.address ? (
              <div className="text-xs text-neutral-600 space-y-1.5 leading-relaxed">
                <p className="text-sm font-bold text-neutral-900">
                  {order.address.full_name}
                </p>
                <p>{order.address.address_line1}</p>
                {order.address.address_line2 && (
                  <p>{order.address.address_line2}</p>
                )}
                <p>
                  {order.address.city}, {order.address.state} —{" "}
                  {order.address.postal_code}
                </p>
                <p className="text-neutral-500 font-medium">
                  {order.address.country}
                </p>
                {order.address.phone && (
                  <p className="pt-2 text-neutral-500">
                    Phone:{" "}
                    <span className="font-semibold text-neutral-800">
                      {order.address.phone}
                    </span>
                  </p>
                )}
              </div>
            ) : (
              <p className="text-xs text-neutral-400 italic">
                Address details not recorded for this order.
              </p>
            )}
          </div>

          {/* Payment Information Card */}
          <div className="bg-white rounded-3xl border border-neutral-200/80 shadow-sm p-6 space-y-4">
            <h2 className="text-sm font-bold text-neutral-900 flex items-center gap-2 pb-3 border-b border-neutral-100">
              <CreditCard className="w-4 h-4 text-neutral-500" />
              <span>Payment Details</span>
            </h2>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-neutral-500">Method</span>
                <span className="font-semibold text-neutral-900 text-right">
                  NovaCart Gateway (Demo)
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-neutral-500">Payment Status</span>
                <div>{renderPaymentBadge(order.payment_status)}</div>
              </div>

              {order.payment_id ? (
                <div className="pt-2 border-t border-neutral-100">
                  <span className="text-neutral-400 block text-[11px] mb-1">
                    Gateway Reference ID
                  </span>
                  <p className="font-mono text-neutral-900 bg-neutral-50 p-2.5 rounded-xl border border-neutral-200 text-[11px] break-all select-all">
                    {order.payment_id}
                  </p>
                </div>
              ) : null}

              <div className="pt-2 border-t border-neutral-100 flex items-center gap-2 text-[11px] text-neutral-500">
                <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>Simulated Sandbox • Verified Transaction</span>
              </div>
            </div>
          </div>

          {/* Order Summary / Totals */}
          <div className="bg-white rounded-3xl border border-neutral-200/80 shadow-sm p-6 space-y-4">
            <h2 className="text-sm font-bold text-neutral-900 pb-3 border-b border-neutral-100">
              Order Summary
            </h2>

            <div className="space-y-2.5 text-xs text-neutral-600">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span className="font-semibold text-neutral-900">
                  {formatCurrency(subtotal)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="font-semibold text-emerald-700">FREE</span>
              </div>
              <div className="flex justify-between">
                <span>Taxes</span>
                <span className="font-semibold text-neutral-900">
                  Included in Price
                </span>
              </div>

              <div className="pt-3 border-t border-neutral-100 flex justify-between items-center text-sm font-extrabold text-neutral-950">
                <span>Grand Total</span>
                <span className="text-base">
                  {formatCurrency(order.total_amount)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
