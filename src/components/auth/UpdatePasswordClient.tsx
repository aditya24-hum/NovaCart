"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import UpdatePasswordForm from "./UpdatePasswordForm";
import { AlertCircle, KeyRound, ArrowRight } from "lucide-react";

/**
 * Client shell for /auth/update-password.
 *
 * Responsibilities:
 *  1. Detect URL error params (otp_expired, access_denied, missing-code, link-expired)
 *     and show an expired-link screen instead of the form.
 *  2. Verify that a live Supabase recovery session exists before showing the
 *     UpdatePasswordForm — prevents showing a useless form when the session
 *     cookie was never written.
 */
export default function UpdatePasswordClient() {
  const params = useSearchParams();

  // ── 1. Detect error params from the URL ────────────────────────────────────
  const urlError = params.get("error");
  const urlErrorCode = params.get("error_code");

  const isExpiredLink =
    urlErrorCode === "otp_expired" ||
    urlError === "access_denied" ||
    urlError === "link-expired" ||
    urlError === "missing-code";

  // ── 2. Check whether a valid Supabase session exists ──────────────────────
  const [sessionReady, setSessionReady] = useState<boolean | null>(null); // null = checking

  useEffect(() => {
    if (isExpiredLink) {
      // No point checking session if we already know the link is bad.
      setSessionReady(false);
      return;
    }

    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => {
      setSessionReady(!!data.session);
    });
  }, [isExpiredLink]);

  // ── Expired / invalid link screen ─────────────────────────────────────────
  if (isExpiredLink || sessionReady === false) {
    return (
      <div className="max-w-md w-full mx-auto bg-white p-8 sm:p-10 rounded-3xl border border-neutral-200/80 shadow-sm text-center space-y-6">
        <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
          <AlertCircle className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-extrabold text-neutral-950 tracking-tight">
            Reset Link Expired
          </h1>
          <p className="text-xs text-neutral-500 leading-relaxed max-w-xs mx-auto">
            This password reset link has expired or has already been used.
            Reset links are valid for{" "}
            <strong className="text-neutral-700">1 hour</strong> and can only
            be clicked once.
          </p>
        </div>

        {(urlErrorCode || urlError) && (
          <p className="text-[11px] text-neutral-400 font-mono bg-neutral-50 rounded-xl px-3 py-2 border border-neutral-100">
            {urlErrorCode ?? urlError}
          </p>
        )}

        <Link
          href="/forgot-password"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold shadow-sm transition-transform active:scale-95"
        >
          <span>Request a New Reset Link</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>

        <p className="text-[11px] text-neutral-400">
          Or{" "}
          <Link href="/login" className="underline hover:text-neutral-700">
            return to sign in
          </Link>
        </p>
      </div>
    );
  }

  // ── Checking session spinner ───────────────────────────────────────────────
  if (sessionReady === null) {
    return (
      <div className="max-w-md w-full mx-auto bg-white p-8 sm:p-10 rounded-3xl border border-neutral-200/80 shadow-sm flex flex-col items-center gap-4 text-center">
        <div className="w-12 h-12 rounded-2xl bg-neutral-100 text-neutral-400 flex items-center justify-center">
          <KeyRound className="w-6 h-6" />
        </div>
        <p className="text-xs text-neutral-500">Verifying your reset link…</p>
      </div>
    );
  }

  // ── Happy path: valid session → show the password form ────────────────────
  return <UpdatePasswordForm />;
}
