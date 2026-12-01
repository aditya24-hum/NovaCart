import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SignupForm from "@/components/auth/SignupForm";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Account — NovaCart",
  description: "Join NovaCart for express checkout, order tracking, and exclusive product drops.",
};

export default function SignupPage() {
  return (
    <div className="min-h-screen flex flex-col bg-neutral-50/60 text-neutral-900">
      <Navbar />

      <main className="flex-1 flex items-center justify-center py-12 sm:py-16 px-4">
        <SignupForm />
      </main>

      <Footer />
    </div>
  );
}
