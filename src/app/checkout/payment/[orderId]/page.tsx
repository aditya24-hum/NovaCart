import { Suspense } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SimulatedPaymentClient from "@/components/checkout/SimulatedPaymentClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Simulated Payment Gateway (Demo) — NovaCart",
  description: "Test simulated payment actions for NovaCart demo order.",
};

export const instant = false; // Required for params access with PPR

interface PageProps {
  params: Promise<{ orderId: string }>;
}

export default async function SimulatedPaymentPage({ params }: PageProps) {
  const { orderId } = await params;

  return (
    <div className="min-h-screen flex flex-col bg-neutral-50/60 text-neutral-900">
      <Navbar />
      <main className="flex-1 flex items-center justify-center py-10 sm:py-16 px-4">
        <Suspense
          fallback={
            <div className="text-sm text-neutral-400 text-center">
              Loading simulated gateway…
            </div>
          }
        >
          <SimulatedPaymentClient orderId={orderId} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
