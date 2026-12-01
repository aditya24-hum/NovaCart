import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import AccountDashboard from "@/components/account/AccountDashboard";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Account — NovaCart",
  description: "View and manage your NovaCart profile, saved addresses, and orders.",
};

export default function AccountPage() {
  return (
    <div className="min-h-screen flex flex-col bg-neutral-50/50 text-neutral-900">
      <Navbar />

      <main className="flex-1">
        <AccountDashboard />
      </main>

      <Footer />
    </div>
  );
}
