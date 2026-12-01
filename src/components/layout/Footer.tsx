import Link from "next/link";
import {
  ShieldCheck,
  Truck,
  RotateCcw,
  Headphones,
  CreditCard,
  Heart,
} from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-neutral-950 text-neutral-300 mt-24 border-t border-neutral-800">
      {/* Trust & Guarantees bar */}
      <div className="border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-100">
                <Truck className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">Free Express Shipping</h4>
                <p className="text-xs text-neutral-400 mt-0.5">On all orders above ₹999</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="p-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-100">
                <ShieldCheck className="w-5 h-5 text-sky-400" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">1-Year Warranty</h4>
                <p className="text-xs text-neutral-400 mt-0.5">100% genuine guaranteed items</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="p-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-100">
                <RotateCcw className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">7-Day Free Returns</h4>
                <p className="text-xs text-neutral-400 mt-0.5">Hassle-free instant pickup</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="p-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-100">
                <Headphones className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">24/7 Dedicated Support</h4>
                <p className="text-xs text-neutral-400 mt-0.5">Instant chat & call assistance</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center text-neutral-950 font-bold text-lg tracking-tight">
                N
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                Nova<span className="text-neutral-400 font-light">Cart</span>
              </span>
            </div>
            <p className="text-sm text-neutral-400 leading-relaxed max-w-sm">
              Curated precision engineering and design-focused consumer electronics built for modern creators, professionals, and tastemakers.
            </p>
            <div className="pt-2 flex items-center gap-2 text-xs text-neutral-400">
              <CreditCard className="w-4 h-4 text-emerald-400" />
              <span>Razorpay 256-bit Secure Encryption</span>
            </div>
          </div>

          {/* Shop */}
          <div className="space-y-3">
            <h5 className="text-xs font-semibold uppercase tracking-wider text-neutral-100">
              Explore Collections
            </h5>
            <ul className="space-y-2.5 text-sm text-neutral-400">
              <li>
                <Link href="/products?category=audio" className="hover:text-white transition-colors">
                  Audio & Headphones
                </Link>
              </li>
              <li>
                <Link href="/products?category=wearables" className="hover:text-white transition-colors">
                  Smart Wearables
                </Link>
              </li>
              <li>
                <Link href="/products?category=computing" className="hover:text-white transition-colors">
                  Laptops & Workspace
                </Link>
              </li>
              <li>
                <Link href="/products?category=lifestyle" className="hover:text-white transition-colors">
                  Home & Minimalist Gear
                </Link>
              </li>
              <li>
                <Link href="/products" className="hover:text-white transition-colors">
                  All Products
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Care */}
          <div className="space-y-3">
            <h5 className="text-xs font-semibold uppercase tracking-wider text-neutral-100">
              Customer Support
            </h5>
            <ul className="space-y-2.5 text-sm text-neutral-400">
              <li>
                <Link href="/account" className="hover:text-white transition-colors">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link href="/support" className="hover:text-white transition-colors">
                  Help Center & FAQ
                </Link>
              </li>
              <li>
                <Link href="/returns" className="hover:text-white transition-colors">
                  Return Policy
                </Link>
              </li>
              <li>
                <Link href="/shipping" className="hover:text-white transition-colors">
                  Shipping Information
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div className="space-y-3">
            <h5 className="text-xs font-semibold uppercase tracking-wider text-neutral-100">
              NovaCart
            </h5>
            <ul className="space-y-2.5 text-sm text-neutral-400">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  Our Philosophy
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-white transition-colors text-neutral-500">
                  Staff Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-neutral-900 bg-neutral-950/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <p>© 2026 NovaCart Inc. All rights reserved. Crafted with precision.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              Engineered with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> for tech lovers
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
