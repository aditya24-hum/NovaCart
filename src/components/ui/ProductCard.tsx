"use client";

import Image from "next/image";
import Link from "next/link";
import { Star, ShoppingBag, Heart, Check } from "lucide-react";
import { Product } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { useStore } from "@/context/StoreContext";
import { useState } from "react";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart, toggleWishlist, isInWishlist } = useStore();
  const [justAdded, setJustAdded] = useState(false);
  const isWishlisted = isInWishlist(product.id);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2000);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  return (
    <div className="group relative flex flex-col bg-white rounded-2xl border border-neutral-100/90 shadow-sm hover:shadow-xl hover:border-neutral-200 transition-all duration-300 overflow-hidden">
      {/* Product Image Wrapper */}
      <Link href={`/products/${product.slug}`} className="relative aspect-square w-full bg-neutral-50 overflow-hidden block">
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
        />

        {/* Badge */}
        {product.badge && (
          <div className="absolute top-3 left-3">
            <span
              className={`text-[11px] font-semibold tracking-wide uppercase px-2.5 py-1 rounded-full shadow-sm backdrop-blur-md ${
                product.badge === "Trending"
                  ? "bg-amber-500/90 text-white"
                  : product.badge === "Best Seller"
                  ? "bg-neutral-900/90 text-white"
                  : product.badge === "Sale"
                  ? "bg-rose-500/90 text-white"
                  : "bg-blue-600/90 text-white"
              }`}
            >
              {product.badge}
            </span>
          </div>
        )}

        {/* Wishlist Button */}
        <button
          onClick={handleToggleWishlist}
          aria-label="Add to wishlist"
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-neutral-600 hover:text-rose-500 hover:bg-white shadow-sm transition-colors"
        >
          <Heart
            className={`w-4 h-4 ${
              isWishlisted ? "text-rose-500 fill-rose-500" : ""
            }`}
          />
        </button>
      </Link>

      {/* Content Info */}
      <div className="flex flex-col flex-1 p-4 sm:p-5">
        <div className="flex items-center justify-between text-xs text-neutral-400 mb-1.5">
          <span>{product.category}</span>
          <div className="flex items-center gap-1 text-amber-500 font-medium">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span className="text-neutral-700 font-semibold">{product.rating}</span>
            <span className="text-neutral-400">({product.reviewCount})</span>
          </div>
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="text-sm font-semibold text-neutral-900 hover:text-neutral-600 transition-colors line-clamp-1 mb-1"
        >
          {product.name}
        </Link>

        <p className="text-xs text-neutral-500 line-clamp-2 mb-4 leading-relaxed">
          {product.shortDescription}
        </p>

        {/* Price and Cart Button */}
        <div className="mt-auto flex items-center justify-between pt-3 border-t border-neutral-100">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-base font-bold text-neutral-900">
                {formatCurrency(product.price)}
              </span>
              {product.originalPrice && (
                <span className="text-xs text-neutral-400 line-through">
                  {formatCurrency(product.originalPrice)}
                </span>
              )}
            </div>
            {product.discountPercentage && (
              <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                Save {product.discountPercentage}%
              </span>
            )}
          </div>

          <button
            onClick={handleAddToCart}
            className={`h-9 px-3.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all duration-200 active:scale-95 ${
              justAdded
                ? "bg-emerald-600 text-white"
                : "bg-neutral-900 hover:bg-neutral-800 text-white shadow-sm"
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" /> Added
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" /> Add
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
