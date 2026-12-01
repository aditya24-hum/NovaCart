import { Suspense } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import UpdatePasswordClient from "@/components/auth/UpdatePasswordClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Update Password — NovaCart",
  description: "Set your new NovaCart account password.",
};

/**
 * Server component page — stays static.
 * UpdatePasswordClient is a "use client" component that:
 *   • reads URL error params (otp_expired, access_denied, etc.)
 *   • checks whether a live Supabase session exists
 *   • renders the expired-link screen OR the UpdatePasswordForm
 *
 * Wrapped in <Suspense> because useSearchParams() requires it in Next.js
 * App Router when used inside a client component rendered by a server page.
 */
export default function UpdatePasswordPage() {
  return (
    <div className="min-h-screen flex flex-col bg-neutral-50/60 text-neutral-900">
      <Navbar />

      <main className="flex-1 flex items-center justify-center py-12 sm:py-16 px-4">
        <Suspense
          fallback={
            <div className="max-w-md w-full mx-auto bg-white p-8 sm:p-10 rounded-3xl border border-neutral-200/80 shadow-sm text-center text-xs text-neutral-400">
              Loading…
            </div>
          }
        >
          <UpdatePasswordClient />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
