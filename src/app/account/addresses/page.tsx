import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import AddressesManager from "@/components/account/AddressesManager";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Delivery Addresses — NovaCart",
  description: "Manage your saved delivery addresses for express checkout.",
};

export default function AddressesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-neutral-50/50 text-neutral-900">
      <Navbar />

      <main className="flex-1">
        <AddressesManager />
      </main>

      <Footer />
    </div>
  );
}
