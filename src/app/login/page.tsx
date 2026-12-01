import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import LoginForm from "@/components/auth/LoginForm";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign In — NovaCart",
  description: "Sign in to access your NovaCart orders, profile, and wishlist.",
};

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-neutral-50/60 text-neutral-900">
      <Navbar />

      <main className="flex-1 flex items-center justify-center py-12 sm:py-16 px-4">
        <LoginForm />
      </main>

      <Footer />
    </div>
  );
}
