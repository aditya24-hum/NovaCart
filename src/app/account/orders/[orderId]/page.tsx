import { Suspense } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import OrderDetailsClient from "@/components/account/OrderDetailsClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Order Details — NovaCart",
  description: "View itemized receipt, shipping updates, and payment status for your order.",
};

export const instant = false; // Required for dynamic params with Next.js PPR

interface PageProps {
  params: Promise<{ orderId: string }>;
}

export default async function OrderDetailsPage({ params }: PageProps) {
  const { orderId } = await params;

  return (
    <div className="min-h-screen flex flex-col bg-neutral-50/50 text-neutral-900">
      <Navbar />

      <main className="flex-1">
        <Suspense
          fallback={
            <div className="max-w-5xl mx-auto px-4 py-16 text-center text-sm text-neutral-400">
              Loading order details…
            </div>
          }
        >
          <OrderDetailsClient orderId={orderId} />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
