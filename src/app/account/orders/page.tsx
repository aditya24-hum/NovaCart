import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import OrdersListClient from "@/components/account/OrdersListClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Orders — NovaCart",
  description: "View and track your previous purchases and order history on NovaCart.",
};

export default function MyOrdersPage() {
  return (
    <div className="min-h-screen flex flex-col bg-neutral-50/50 text-neutral-900">
      <Navbar />

      <main className="flex-1">
        <OrdersListClient />
      </main>

      <Footer />
    </div>
  );
}
