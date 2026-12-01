"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
import { createClient } from "@/lib/supabase/client";
import {
  User,
  Mail,
  Calendar,
  ShieldCheck,
  ShoppingBag,
  Heart,
  LogOut,
  MapPin,
  Clock,
  ArrowRight,
  Sparkles,
  Package,
} from "lucide-react";

export default function AccountDashboard() {
  const { user, signOut, isLoading } = useAuth();
  const { cartCount, wishlistCount } = useStore();
  const supabase = useMemo(() => createClient(), []);
  const [orderCount, setOrderCount] = useState<number>(0);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { count } = await supabase
        .from("orders")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id);
      if (count !== null) {
        setOrderCount(count);
      }
    })();
  }, [user, supabase]);

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-sm text-neutral-400">
        Loading account details...
      </div>
    );
  }

  // If not logged in, show login/signup portal with member benefits
  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="text-center max-w-xl mx-auto mb-10 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-900 text-neutral-100 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>NovaCart Membership</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-950 tracking-tight">
            Welcome to NovaCart
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed">
            Sign in to track orders, manage your profile, access your saved wishlist, and checkout faster.
          </p>
        </div>

        {/* Dual Actions Box */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {/* Sign In */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-neutral-200/80 shadow-sm flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-neutral-100 flex items-center justify-center text-neutral-900 font-bold">
                <User className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold text-neutral-900">Returning Customer</h2>
              <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed">
                Already have a NovaCart account? Sign in with your registered email and password to access your dashboard.
              </p>
            </div>

            <Link
              href="/login"
              className="w-full py-3.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition-transform active:scale-98"
            >
              <span>Sign In to Your Account</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Create Account */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-neutral-200/80 shadow-sm flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                <Sparkles className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold text-neutral-900">New to NovaCart?</h2>
              <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed">
                Create an account in 30 seconds to enjoy express checkout, save your wishlist, and receive exclusive drops.
              </p>
            </div>

            <Link
              href="/signup"
              className="w-full py-3.5 rounded-xl bg-neutral-100 hover:bg-neutral-200/80 text-neutral-900 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-transform active:scale-98"
            >
              <span>Create NovaCart Account</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Authenticated Dashboard
  const fullName = user.user_metadata?.full_name || "NovaCart Member";
  const userInitials = (fullName?.[0] || user.email?.[0] || "U").toUpperCase();
  const joinedDate = user.created_at
    ? new Date(user.created_at).toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric",
      })
    : "Recently";

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Profile Header Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-neutral-200/80 shadow-sm mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4 sm:gap-5">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-neutral-900 text-white flex items-center justify-center text-2xl font-bold shadow-md">
            {userInitials}
          </div>
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Verified Account</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-neutral-950">
              {fullName}
            </h1>
            <p className="text-xs text-neutral-500 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5" />
              <span>{user.email}</span>
            </p>
          </div>
        </div>

        <button
          onClick={signOut}
          className="px-5 py-2.5 rounded-xl border border-rose-200 bg-rose-50/50 hover:bg-rose-50 text-rose-700 text-xs font-semibold flex items-center justify-center gap-2 transition-colors self-start md:self-center"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Quick Activity Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Link
          href="/cart"
          className="bg-white p-5 rounded-2xl border border-neutral-200/70 shadow-sm hover:border-neutral-300 transition-colors"
        >
          <div className="flex items-center justify-between text-neutral-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Cart</span>
            <ShoppingBag className="w-4 h-4" />
          </div>
          <p className="text-2xl font-extrabold text-neutral-900">{cartCount}</p>
          <p className="text-[11px] text-neutral-400 mt-0.5">items in cart</p>
        </Link>

        <Link
          href="/wishlist"
          className="bg-white p-5 rounded-2xl border border-neutral-200/70 shadow-sm hover:border-neutral-300 transition-colors"
        >
          <div className="flex items-center justify-between text-neutral-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Wishlist</span>
            <Heart className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-2xl font-extrabold text-neutral-900">{wishlistCount}</p>
          <p className="text-[11px] text-neutral-400 mt-0.5">saved products</p>
        </Link>

        <Link
          href="/account/orders"
          className="bg-white p-5 rounded-2xl border border-neutral-200/70 shadow-sm hover:border-neutral-300 transition-colors group"
        >
          <div className="flex items-center justify-between text-neutral-400 mb-2 group-hover:text-neutral-900 transition-colors">
            <span className="text-xs font-semibold uppercase tracking-wider">Orders</span>
            <Clock className="w-4 h-4" />
          </div>
          <p className="text-2xl font-extrabold text-neutral-900">{orderCount}</p>
          <p className="text-[11px] text-neutral-400 mt-0.5">view order history →</p>
        </Link>

        <div className="bg-white p-5 rounded-2xl border border-neutral-200/70 shadow-sm">
          <div className="flex items-center justify-between text-neutral-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Member Since</span>
            <Calendar className="w-4 h-4" />
          </div>
          <p className="text-sm font-bold text-neutral-900 mt-2 truncate">{joinedDate}</p>
          <p className="text-[11px] text-neutral-400 mt-0.5">registered customer</p>
        </div>
      </div>

      {/* Account Details & Security Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Profile Information */}
        <div className="bg-white p-6 sm:p-7 rounded-3xl border border-neutral-200/80 shadow-sm space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-900 pb-3 border-b border-neutral-100 flex items-center gap-2">
            <User className="w-4 h-4 text-neutral-700" />
            <span>Profile Information</span>
          </h3>

          <div className="space-y-3 text-xs sm:text-sm">
            <div className="flex justify-between py-2 border-b border-neutral-50">
              <span className="text-neutral-500 font-medium">Full Name</span>
              <span className="font-bold text-neutral-900">{fullName}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-neutral-50">
              <span className="text-neutral-500 font-medium">Email Address</span>
              <span className="font-bold text-neutral-900">{user.email}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-neutral-50">
              <span className="text-neutral-500 font-medium">Account ID</span>
              <span className="font-mono text-[11px] text-neutral-600 truncate max-w-[180px]">
                {user.id}
              </span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-neutral-500 font-medium">Email Verified</span>
              <span className="font-bold text-emerald-600">
                {user.email_confirmed_at ? "Yes" : "Pending Verification"}
              </span>
            </div>
          </div>
        </div>

        {/* Security & Password */}
        <div className="bg-white p-6 sm:p-7 rounded-3xl border border-neutral-200/80 shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-900 pb-3 border-b border-neutral-100 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-neutral-700" />
              <span>Security & Password</span>
            </h3>
            <p className="text-xs text-neutral-500 mt-3 leading-relaxed">
              Your account password is encrypted and secured by Supabase PostgreSQL Auth. You can request a password reset anytime.
            </p>
          </div>

          <div className="pt-4 border-t border-neutral-100 space-y-2">
            <Link
              href="/forgot-password"
              className="w-full py-3 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-900 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <span>Change Account Password</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Management Cards (Orders & Addresses) */}
      <div className="mt-6 space-y-4">
        {/* Order History */}
        <div className="bg-white p-6 sm:p-7 rounded-3xl border border-neutral-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-2xl bg-neutral-100 flex items-center justify-center shrink-0">
              <Package className="w-5 h-5 text-neutral-700" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-neutral-900">Purchase History & Invoices</h3>
              <p className="text-xs text-neutral-500 mt-0.5">
                Track active deliveries, inspect invoices, and review previous orders.
              </p>
            </div>
          </div>
          <Link
            href="/account/orders"
            className="shrink-0 px-5 py-2.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold flex items-center gap-2 transition-colors shadow-sm"
          >
            <span>View All Orders</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Delivery Addresses */}
        <div className="bg-white p-6 sm:p-7 rounded-3xl border border-neutral-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-2xl bg-neutral-100 flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5 text-neutral-700" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-neutral-900">Delivery Addresses</h3>
              <p className="text-xs text-neutral-500 mt-0.5">
                Manage your saved shipping addresses for faster checkout.
              </p>
            </div>
          </div>
          <Link
            href="/account/addresses"
            className="shrink-0 px-5 py-2.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-900 text-xs font-semibold flex items-center gap-2 transition-colors"
          >
            <span>Manage Addresses</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
