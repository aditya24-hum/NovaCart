"use client";

import { useState } from "react";
import { Mail, CheckCircle, ArrowRight } from "lucide-react";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setIsSubscribed(true);
  };

  return (
    <section className="py-16 sm:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl bg-neutral-900 text-white p-8 sm:p-12 lg:p-16 overflow-hidden">
          {/* Subtle Ambient Radial */}
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-2xl mx-auto text-center space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-800 text-neutral-300 text-xs font-medium">
              <Mail className="w-3.5 h-3.5" />
              <span>NovaCart Dispatch</span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
              Stay ahead with curated product drops & insider deals.
            </h2>

            <p className="text-xs sm:text-sm text-neutral-400 max-w-md mx-auto leading-relaxed">
              No spam, ever. Receive exclusive drop notices, subscriber-only discounts, and tech setup inspiration.
            </p>

            {isSubscribed ? (
              <div className="pt-4 flex items-center justify-center gap-2 text-emerald-400 font-medium text-sm">
                <CheckCircle className="w-5 h-5" />
                <span>You&apos;re subscribed! Check your inbox for your ₹500 welcome coupon.</span>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="pt-4 flex flex-col sm:flex-row items-center gap-3 max-w-md mx-auto"
              >
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address..."
                  required
                  className="w-full px-4 py-3 rounded-xl bg-neutral-800/90 text-sm text-white placeholder-neutral-400 border border-neutral-700/80 focus:border-white focus:outline-none transition-colors"
                />
                <button
                  type="submit"
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white hover:bg-neutral-100 text-neutral-950 text-sm font-semibold flex items-center justify-center gap-2 transition-transform active:scale-95 flex-shrink-0"
                >
                  <span>Join</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            <p className="text-[11px] text-neutral-500 pt-2">
              By subscribing, you agree to our Privacy Policy and Terms of Service. Unsubscribe anytime.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
