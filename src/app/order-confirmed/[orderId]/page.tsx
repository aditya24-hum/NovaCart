import { Suspense } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import OrderConfirmedClient from "@/components/checkout/OrderConfirmedClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Order Confirmed — NovaCart",
  description: "Your NovaCart order has been placed successfully.",
};

export const instant = false; // Required for params access with PPR

interface PageProps {
  params: Promise<{ orderId: string }>;
}

export default async function OrderConfirmedPage({ params }: PageProps) {
  const { orderId } = await params;

  return (
    <div className="min-h-screen flex flex-col bg-neutral-50/60 text-neutral-900">
      <Navbar />
      <main className="flex-1 flex items-center justify-center py-12 sm:py-16 px-4">
        <Suspense
          fallback={
            <div className="text-sm text-neutral-400 text-center">
              Loading order details…
            </div>
          }
        >
          <OrderConfirmedClient orderId={orderId} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
