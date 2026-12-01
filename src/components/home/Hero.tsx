import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ShieldCheck, Zap, Sparkles } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-neutral-50 via-white to-white py-12 sm:py-16 lg:py-24 border-b border-neutral-100">
      {/* Subtle Background Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-gradient-to-tr from-amber-100/40 via-sky-100/40 to-purple-100/40 blur-3xl pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Headlines & Call to Actions */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            {/* Pill Tag */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-neutral-900 text-neutral-100 text-xs font-medium tracking-wide shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Next-Gen Audio & Workspace Gear 2026</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-neutral-950 leading-[1.1]">
              Purity in Design. <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-neutral-900 via-neutral-700 to-neutral-500 bg-clip-text text-transparent">
                Power in Performance.
              </span>
            </h1>

            {/* Subheading */}
            <p className="text-base sm:text-lg text-neutral-600 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Discover NovaCart&apos;s curated collection of state-of-the-art tech, minimalist workspace essentials, and premium acoustics designed for modern excellence.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4 pt-2">
              <Link
                href="/products"
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white font-medium text-sm flex items-center justify-center gap-2 shadow-lg shadow-neutral-950/10 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
              >
                <span>Shop All Products</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/products?category=audio"
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-neutral-100 hover:bg-neutral-200/80 text-neutral-900 font-medium text-sm flex items-center justify-center transition-all duration-200"
              >
                Explore Audio Series
              </Link>
            </div>

            {/* Mini Trust Stats */}
            <div className="pt-6 border-t border-neutral-100 grid grid-cols-3 gap-4 max-w-lg mx-auto lg:mx-0 text-left">
              <div>
                <p className="text-2xl font-bold text-neutral-900">50K+</p>
                <p className="text-xs text-neutral-500">Satisfied Buyers</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-neutral-900">4.9/5</p>
                <p className="text-xs text-neutral-500">Average Rating</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-neutral-900">100%</p>
                <p className="text-xs text-neutral-500">Authentic Tech</p>
              </div>
            </div>
          </div>

          {/* Right Column: Hero Visual Showcase */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              {/* Product Hero Card */}
              <div className="relative rounded-3xl overflow-hidden bg-neutral-100 border border-neutral-200/80 shadow-2xl group">
                <div className="aspect-[4/5] relative">
                  <Image
                    src="https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1000&q=80"
                    alt="NovaSound Elite Studio Headphones"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 500px"
                    className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/80 via-neutral-950/20 to-transparent" />
                </div>

                {/* Overlaid Details */}
                <div className="absolute bottom-0 inset-x-0 p-6 text-white space-y-2">
                  <span className="text-[10px] tracking-widest uppercase font-semibold text-amber-300">
                    Featured Flagship
                  </span>
                  <h3 className="text-xl font-bold">NovaSound Elite Wireless</h3>
                  <p className="text-xs text-neutral-300 line-clamp-2">
                    Lossless spatial audio with adaptive acoustic cancellation and beryllium drivers.
                  </p>
                  <div className="pt-2 flex items-center justify-between">
                    <span className="text-lg font-bold">₹16,999</span>
                    <Link
                      href="/products/novasound-pro-headphones"
                      className="px-4 py-1.5 rounded-lg bg-white text-neutral-950 text-xs font-semibold hover:bg-neutral-100 transition-colors"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </div>

              {/* Floating Feature Card 1 */}
              <div className="hidden sm:flex items-center gap-3 absolute -top-4 -left-6 bg-white/95 backdrop-blur-md p-3.5 rounded-2xl shadow-xl border border-neutral-100 animate-bounce-slow">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-neutral-900">Official Warranty</p>
                  <p className="text-[11px] text-neutral-500">2-Year Complete Coverage</p>
                </div>
              </div>

              {/* Floating Feature Card 2 */}
              <div className="hidden sm:flex items-center gap-3 absolute -bottom-4 -right-4 bg-white/95 backdrop-blur-md p-3.5 rounded-2xl shadow-xl border border-neutral-100">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-neutral-900">Express Delivery</p>
                  <p className="text-[11px] text-neutral-500">Same-Day Dispatch Ready</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
