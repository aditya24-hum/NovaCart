import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CheckoutClient from "@/components/checkout/CheckoutClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Checkout — NovaCart",
  description: "Complete your NovaCart order securely.",
};

export default function CheckoutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-neutral-50/60 text-neutral-900">
      <Navbar />
      <main className="flex-1 py-6 sm:py-8">
        <CheckoutClient />
      </main>
      <Footer />
    </div>
  );
}
