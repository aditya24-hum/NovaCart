import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Timer, Tag } from "lucide-react";

export default function PromoBanner() {
  return (
    <section className="py-16 sm:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden bg-neutral-950 text-white shadow-2xl">
          {/* Background image with gentle tint */}
          <div className="absolute inset-0 opacity-40 mix-blend-luminosity">
            <Image
              src="https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=1600&q=80"
              alt="Promo background"
              fill
              className="object-cover object-center"
            />
          </div>

          {/* Gradient overlays */}
          <div className="absolute inset-0 bg-gradient-to-r from-neutral-950 via-neutral-950/80 to-transparent" />

          {/* Banner Content */}
          <div className="relative z-10 p-8 sm:p-12 lg:p-16 max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-semibold">
              <Tag className="w-3.5 h-3.5" />
              <span>Limited Spring Offer — Up to 35% Off</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              Acoustic Precision Meets Minimalist Art.
            </h2>

            <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
              Equip your creative space with reference-grade monitors, custom aluminum mechanics, and active wireless noise-cancellation audio.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <div className="flex items-center gap-2 text-xs text-neutral-300 bg-neutral-900/80 px-3.5 py-2 rounded-xl border border-neutral-800">
                <Timer className="w-4 h-4 text-amber-400" />
                <span>Ends in: <strong>48 hours</strong></span>
              </div>
              <span className="text-xs text-neutral-400 font-mono">Use code: <span className="text-amber-300 font-bold">NOVA35</span></span>
            </div>

            <div className="pt-2">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-white text-neutral-950 hover:bg-neutral-100 font-semibold text-sm transition-all duration-200 shadow-lg hover:scale-105 active:scale-95"
              >
                <span>Claim Offer</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
