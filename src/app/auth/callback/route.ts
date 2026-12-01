import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * PKCE auth callback handler.
 *
 * Supabase redirects here after:
 *   - Email confirmation (sign-up)
 *   - Password reset (recovery)
 *   - OAuth sign-in
 *
 * The URL always contains ?code=<pkce_code>.
 * We exchange the code for a session, write the session cookies onto the
 * response, then forward the user to `next` (default: /account).
 *
 * Security: `next` is validated to be a relative path starting with /
 * so external redirects are impossible.
 */

function isSafeNext(next: string): boolean {
  // Must be a relative path — starts with / and contains no protocol or host.
  return (
    typeof next === "string" &&
    next.startsWith("/") &&
    !next.startsWith("//") &&
    !next.includes(":")
  );
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  // Validate and sanitise the `next` redirect target.
  const rawNext = searchParams.get("next") ?? "/account";
  const next = isSafeNext(rawNext) ? rawNext : "/account";

  // ── No code present ────────────────────────────────────────────────────────
  if (!code) {
    console.error("[auth/callback] No PKCE code found in URL.");
    return NextResponse.redirect(
      `${origin}/forgot-password?error=missing-code`
    );
  }

  // ── Build a server Supabase client that can write cookies ──────────────────
  const cookieStore = await cookies();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseAnonKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

  // We need to collect the cookies that Supabase wants to set so we can
  // attach them to the redirect response.
  const cookiesToSet: Array<{
    name: string;
    value: string;
    options: Parameters<typeof cookieStore.set>[2];
  }> = [];

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(incoming) {
        // Buffer the cookies — we'll apply them to the redirect response below.
        incoming.forEach(({ name, value, options }) => {
          cookiesToSet.push({ name, value, options });
        });
      },
    },
  });

  // ── Exchange the PKCE code for a session ───────────────────────────────────
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error || !data.session) {
    console.error("[auth/callback] exchangeCodeForSession failed:", error);
    return NextResponse.redirect(
      `${origin}/forgot-password?error=link-expired`
    );
  }

  // ── Build the redirect response and attach session cookies ────────────────
  // Determine where to send the user.
  // For a password-recovery session always go to /auth/update-password,
  // regardless of what `next` says, to avoid accidentally landing on a page
  // that requires a full (non-recovery) session.
  const sessionType = data.session.user?.app_metadata?.provider; // not type
  // @supabase/ssr doesn't expose session.type directly, so we check the
  // `amr` (authentication method reference) claim if available.
  const amr: Array<{ method: string }> | undefined =
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (data.session as any).amr ?? (data.session.user as any)?.amr;
  const isRecovery =
    next === "/auth/update-password" ||
    (Array.isArray(amr) && amr.some((m) => m.method === "recovery"));

  const destination = isRecovery ? "/auth/update-password" : next;

  const redirectResponse = NextResponse.redirect(`${origin}${destination}`);

  // Write the session cookies onto the redirect response so the browser
  // stores them before the update-password page is rendered.
  cookiesToSet.forEach(({ name, value, options }) => {
    redirectResponse.cookies.set(name, value, options ?? {});
  });

  // Suppress TypeScript unused-var warning (sessionType only kept for context).
  void sessionType;

  return redirectResponse;
}
