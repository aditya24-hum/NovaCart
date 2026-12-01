"use client";

import Link from "next/link";
import Image from "next/image";
import { useStore } from "@/context/StoreContext";
import { formatCurrency } from "@/lib/utils";
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShieldCheck,
  Truck,
  RotateCcw,
  Sparkles,
} from "lucide-react";

export default function CartPageContent() {
  const { cart, updateCartQuantity, removeFromCart, clearCart, cartSubtotal } =
    useStore();

  const shipping = cartSubtotal >= 999 || cartSubtotal === 0 ? 0 : 99;
  const total = cartSubtotal + shipping;

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="max-w-md mx-auto space-y-6">
          <div className="w-20 h-20 bg-neutral-100 rounded-full flex items-center justify-center mx-auto text-neutral-400">
            <ShoppingBag className="w-10 h-10" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight">
              Your cart is empty
            </h1>
            <p className="text-sm text-neutral-500 leading-relaxed">
              Looks like you haven&apos;t added any items to your shopping cart yet. Explore our curated collections to get started.
            </p>
          </div>
          <div className="pt-2">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-medium text-sm transition-all duration-200 shadow-sm"
            >
              <span>Explore Catalog</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-8 border-b border-neutral-100 gap-4">
        <div>
          <span className="text-xs uppercase tracking-wider font-semibold text-neutral-400">
            Checkout Process
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight mt-1">
            Shopping Cart
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 mt-1">
            Review your selected tech essentials before heading to checkout.
          </p>
        </div>

        <button
          onClick={clearCart}
          className="text-xs font-semibold text-rose-600 hover:text-rose-700 transition-colors self-start sm:self-auto flex items-center gap-1.5"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear All Items</span>
        </button>
      </div>

      {/* Main Grid: Cart Items (left) + Order Summary (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pt-8">
        {/* Cart Items List */}
        <div className="lg:col-span-8 space-y-4">
          {cart.map(({ product, quantity }) => (
            <div
              key={product.id}
              className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 sm:p-6 rounded-2xl border border-neutral-100 bg-white shadow-sm hover:border-neutral-200 transition-all gap-4"
            >
              {/* Product Info */}
              <div className="flex items-center gap-4 flex-1">
                <Link
                  href={`/products/${product.slug}`}
                  className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-neutral-50 flex-shrink-0 border border-neutral-100"
                >
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    className="object-cover"
                  />
                </Link>

                <div className="space-y-1">
                  <span className="text-[11px] uppercase tracking-wider font-semibold text-neutral-400">
                    {product.category}
                  </span>
                  <Link
                    href={`/products/${product.slug}`}
                    className="text-sm sm:text-base font-bold text-neutral-900 hover:text-neutral-600 transition-colors line-clamp-1"
                  >
                    {product.name}
                  </Link>
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm font-bold text-neutral-900">
                      {formatCurrency(product.price)}
                    </span>
                    {product.originalPrice && (
                      <span className="text-xs text-neutral-400 line-through">
                        {formatCurrency(product.originalPrice)}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Quantity Controls & Total */}
              <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-0 border-neutral-100">
                {/* Quantity Toggle */}
                <div className="flex items-center border border-neutral-200 rounded-xl overflow-hidden bg-neutral-50/50">
                  <button
                    onClick={() => updateCartQuantity(product.id, quantity - 1)}
                    className="p-2 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 text-xs font-bold text-neutral-900 min-w-[28px] text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={() => updateCartQuantity(product.id, quantity + 1)}
                    disabled={quantity >= (product.stockCount || 10)}
                    className="p-2 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 disabled:opacity-30 transition-colors"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Subtotal for this item */}
                <span className="text-sm sm:text-base font-bold text-neutral-900 min-w-[80px] text-right">
                  {formatCurrency(product.price * quantity)}
                </span>

                {/* Remove button */}
                <button
                  onClick={() => removeFromCart(product.id)}
                  className="p-2 text-neutral-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                  aria-label="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}

          {/* Delivery perk notice */}
          <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-100 text-xs text-neutral-600 flex items-center gap-3">
            <Truck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            {cartSubtotal >= 999 ? (
              <span>
                <strong>Free Express Shipping unlocked!</strong> Your order qualifies for expedited priority delivery.
              </span>
            ) : (
              <span>
                Add <strong>{formatCurrency(999 - cartSubtotal)}</strong> more to your order to qualify for <strong>Free Express Shipping</strong>.
              </span>
            )}
          </div>
        </div>

        {/* Order Summary Card */}
        <div className="lg:col-span-4">
          <div className="bg-neutral-50/70 p-6 sm:p-7 rounded-3xl border border-neutral-200/80 space-y-6 sticky top-28">
            <h3 className="text-base font-bold text-neutral-900 tracking-tight pb-3 border-b border-neutral-200">
              Order Summary
            </h3>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-neutral-600">
                <span>Subtotal ({cart.reduce((a, b) => a + b.quantity, 0)} items)</span>
                <span className="font-semibold text-neutral-900">{formatCurrency(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span>Estimated Shipping</span>
                <span className="font-semibold text-neutral-900">
                  {shipping === 0 ? (
                    <span className="text-emerald-600 font-bold">FREE</span>
                  ) : (
                    formatCurrency(shipping)
                  )}
                </span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span>Taxes & GST</span>
                <span className="text-xs text-neutral-400">Included in prices</span>
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-200 flex justify-between items-baseline">
              <div>
                <span className="text-base font-extrabold text-neutral-900">Total</span>
                <p className="text-[11px] text-neutral-400">Total payable amount</p>
              </div>
              <span className="text-2xl font-extrabold text-neutral-900">
                {formatCurrency(total)}
              </span>
            </div>

            <Link
              href="/checkout"
              className="w-full py-4 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-neutral-950/10 transition-transform active:scale-98"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            {/* Micro guarantees */}
            <div className="pt-2 space-y-2 text-[11px] text-neutral-500">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-neutral-400" />
                <span>100% Secure 256-bit encrypted transactions</span>
              </div>
              <div className="flex items-center gap-2">
                <RotateCcw className="w-3.5 h-3.5 text-neutral-400" />
                <span>7-Day Hassle-Free Instant Returns</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
