import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CartPageContent from "@/components/cart/CartPageContent";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shopping Cart — NovaCart",
  description: "Review your selected items, update quantities, and proceed to checkout.",
};

export default function CartPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-neutral-900">
      <Navbar />

      <main className="flex-1">
        <CartPageContent />
      </main>

      <Footer />
    </div>
  );
}
