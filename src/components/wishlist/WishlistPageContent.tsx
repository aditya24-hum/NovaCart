"use client";

import Link from "next/link";
import Image from "next/image";
import { useStore } from "@/context/StoreContext";
import { formatCurrency } from "@/lib/utils";
import {
  Heart,
  ShoppingBag,
  Trash2,
  ArrowRight,
  Star,
  Check,
} from "lucide-react";
import { useState } from "react";

export default function WishlistPageContent() {
  const { wishlist, toggleWishlist, moveToCart } = useStore();
  const [movedId, setMovedId] = useState<string | null>(null);

  const handleMoveToCart = (product: (typeof wishlist)[0]) => {
    moveToCart(product);
    setMovedId(product.id);
    setTimeout(() => setMovedId(null), 2000);
  };

  if (wishlist.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="max-w-md mx-auto space-y-6">
          <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mx-auto text-rose-400">
            <Heart className="w-10 h-10" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight">
              Your wishlist is empty
            </h1>
            <p className="text-sm text-neutral-500 leading-relaxed">
              Explore our tech catalog and click the heart icon on any product to save it here for later.
            </p>
          </div>
          <div className="pt-2">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-medium text-sm transition-all duration-200 shadow-sm"
            >
              <span>Explore Products</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-8 border-b border-neutral-100 gap-4">
        <div>
          <span className="text-xs uppercase tracking-wider font-semibold text-neutral-400">
            Personal Collection
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight mt-1">
            My Wishlist
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 mt-1">
            {wishlist.length} item{wishlist.length > 1 ? "s" : ""} saved for later.
          </p>
        </div>

        <Link
          href="/products"
          className="text-xs font-semibold text-neutral-600 hover:text-neutral-900 transition-colors flex items-center gap-1.5"
        >
          <span>Continue Shopping</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Wishlist Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-8">
        {wishlist.map((product) => (
          <div
            key={product.id}
            className="group relative flex flex-col bg-white rounded-2xl border border-neutral-100/90 shadow-sm hover:shadow-xl hover:border-neutral-200 transition-all duration-300 overflow-hidden"
          >
            {/* Image */}
            <Link
              href={`/products/${product.slug}`}
              className="relative aspect-square w-full bg-neutral-50 overflow-hidden block"
            >
              <Image
                src={product.image}
                alt={product.name}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
              />

              {/* Remove from wishlist button */}
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  toggleWishlist(product);
                }}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 backdrop-blur-md flex items-center justify-center text-rose-500 hover:bg-white shadow-sm transition-colors"
                aria-label="Remove from wishlist"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </Link>

            {/* Info */}
            <div className="flex flex-col flex-1 p-4 sm:p-5">
              <div className="flex items-center justify-between text-xs text-neutral-400 mb-1.5">
                <span>{product.category}</span>
                <div className="flex items-center gap-1 text-amber-500 font-medium">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span className="text-neutral-700 font-semibold">{product.rating}</span>
                </div>
              </div>

              <Link
                href={`/products/${product.slug}`}
                className="text-sm font-semibold text-neutral-900 hover:text-neutral-600 transition-colors line-clamp-1 mb-1"
              >
                {product.name}
              </Link>

              <div className="mt-auto pt-3 border-t border-neutral-100 flex items-center justify-between">
                <div>
                  <span className="text-base font-bold text-neutral-900">
                    {formatCurrency(product.price)}
                  </span>
                  {product.originalPrice && (
                    <span className="text-xs text-neutral-400 line-through block">
                      {formatCurrency(product.originalPrice)}
                    </span>
                  )}
                </div>

                <button
                  onClick={() => handleMoveToCart(product)}
                  className={`h-9 px-3.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all duration-200 active:scale-95 ${
                    movedId === product.id
                      ? "bg-emerald-600 text-white"
                      : "bg-neutral-900 hover:bg-neutral-800 text-white shadow-sm"
                  }`}
                >
                  {movedId === product.id ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> In Cart
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-3.5 h-3.5" /> Move to Cart
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
