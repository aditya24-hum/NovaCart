import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Forgot Password — NovaCart",
  description: "Reset your NovaCart account password securely.",
};

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen flex flex-col bg-neutral-50/60 text-neutral-900">
      <Navbar />

      <main className="flex-1 flex items-center justify-center py-12 sm:py-16 px-4">
        <ForgotPasswordForm />
      </main>

      <Footer />
    </div>
  );
}
