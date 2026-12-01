"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Product } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { useStore } from "@/context/StoreContext";
import {
  Star,
  ShieldCheck,
  Truck,
  RotateCcw,
  ShoppingBag,
  Heart,
  Share2,
  Minus,
  Plus,
  Check,
  ChevronRight,
  Sparkles,
} from "lucide-react";

interface ProductDetailsClientProps {
  product: Product;
}

export default function ProductDetailsClient({ product }: ProductDetailsClientProps) {
  const images = product.images && product.images.length > 0 ? product.images : [product.image];
  const [selectedImage, setSelectedImage] = useState(images[0]);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [activeTab, setActiveTab] = useState<"specs" | "reviews">("specs");

  const { addToCart, toggleWishlist, isInWishlist } = useStore();
  const isWishlisted = isInWishlist(product.id);

  const handleAddToCart = () => {
    addToCart(product, quantity);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2500);
  };

  const handleToggleWishlist = () => {
    toggleWishlist(product);
  };

  const handleQuantityChange = (delta: number) => {
    setQuantity((prev) => {
      const next = prev + delta;
      return next >= 1 && next <= (product.stockCount || 10) ? next : prev;
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-xs text-neutral-400 mb-8 overflow-x-auto whitespace-nowrap">
        <Link href="/" className="hover:text-neutral-900 transition-colors">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5 flex-shrink-0" />
        <Link href="/products" className="hover:text-neutral-900 transition-colors">
          Products
        </Link>
        <ChevronRight className="w-3.5 h-3.5 flex-shrink-0" />
        <Link
          href={`/products?category=${product.categorySlug}`}
          className="hover:text-neutral-900 transition-colors"
        >
          {product.category}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 flex-shrink-0" />
        <span className="text-neutral-900 font-medium truncate max-w-[200px] sm:max-w-none">
          {product.name}
        </span>
      </nav>

      {/* Main Product Showcase Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Left: Gallery (6 cols) */}
        <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
          {/* Thumbnails list */}
          {images.length > 1 && (
            <div className="flex sm:flex-col gap-3 overflow-x-auto sm:overflow-visible pb-2 sm:pb-0 flex-shrink-0">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(img)}
                  className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 transition-all flex-shrink-0 bg-neutral-50 ${
                    selectedImage === img
                      ? "border-neutral-900 shadow-sm"
                      : "border-neutral-200/80 hover:border-neutral-400"
                  }`}
                >
                  <Image
                    src={img}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    fill
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Main Large Display Image */}
          <div className="relative aspect-square w-full rounded-3xl overflow-hidden bg-neutral-50 border border-neutral-100/90 shadow-sm">
            <Image
              src={selectedImage}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 600px"
              className="object-cover object-center"
            />
            {product.badge && (
              <div className="absolute top-4 left-4">
                <span className="text-xs font-semibold tracking-wider uppercase px-3 py-1 rounded-full bg-neutral-900/90 text-white backdrop-blur-md shadow-sm">
                  {product.badge}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Product Details & Purchase Actions (5 cols) */}
        <div className="lg:col-span-5 flex flex-col space-y-6">
          {/* Category & Rating */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-neutral-400 uppercase tracking-wider font-semibold">
                {product.category}
              </span>
              <div className="flex items-center gap-1.5 text-amber-500 font-semibold">
                <Star className="w-4 h-4 fill-amber-400" />
                <span>{product.rating}</span>
                <span className="text-neutral-400 font-normal">
                  ({product.reviewCount} reviews)
                </span>
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-950 tracking-tight leading-tight">
              {product.name}
            </h1>
          </div>

          {/* Pricing Box */}
          <div className="p-4 rounded-2xl bg-neutral-50/80 border border-neutral-100 flex items-center justify-between">
            <div>
              <div className="flex items-baseline gap-2.5">
                <span className="text-2xl sm:text-3xl font-extrabold text-neutral-900">
                  {formatCurrency(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="text-sm text-neutral-400 line-through font-medium">
                    {formatCurrency(product.originalPrice)}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-neutral-400 mt-0.5">
                Inclusive of all taxes & free delivery
              </p>
            </div>

            {product.discountPercentage && (
              <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                Save {product.discountPercentage}%
              </span>
            )}
          </div>

          {/* Description */}
          <p className="text-sm text-neutral-600 leading-relaxed">
            {product.description || product.shortDescription}
          </p>

          {/* Key Bullet Features */}
          {product.features && product.features.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-900">
                Key Highlights
              </h4>
              <ul className="space-y-1.5">
                {product.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-neutral-600">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500 flex-shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Stock Availability indicator */}
          <div className="pt-2">
            {product.inStock ? (
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>
                  In Stock {product.stockCount ? `(${product.stockCount} units remaining)` : ""}
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs font-semibold text-rose-500">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                <span>Currently Out of Stock</span>
              </div>
            )}
          </div>

          {/* Quantity Selector & Action Buttons */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-700">
                Quantity
              </span>
              <div className="flex items-center border border-neutral-200 rounded-xl overflow-hidden bg-white">
                <button
                  onClick={() => handleQuantityChange(-1)}
                  disabled={quantity <= 1}
                  className="px-3 py-2 text-neutral-500 hover:text-neutral-900 disabled:opacity-30 transition-colors"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-4 py-2 text-xs font-bold text-neutral-900 min-w-[36px] text-center">
                  {quantity}
                </span>
                <button
                  onClick={() => handleQuantityChange(1)}
                  disabled={quantity >= (product.stockCount || 10)}
                  className="px-3 py-2 text-neutral-500 hover:text-neutral-900 disabled:opacity-30 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={handleAddToCart}
                disabled={!product.inStock}
                className={`flex-1 py-3.5 rounded-2xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition-all duration-200 active:scale-98 ${
                  justAdded
                    ? "bg-emerald-600 text-white"
                    : "bg-neutral-950 hover:bg-neutral-800 text-white disabled:bg-neutral-200"
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4" /> Added to Cart ({quantity})
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" /> Add to Cart
                  </>
                )}
              </button>

              <button
                onClick={handleToggleWishlist}
                aria-label="Wishlist toggle"
                className={`p-3.5 rounded-2xl border transition-colors ${
                  isWishlisted
                    ? "border-rose-300 bg-rose-50 text-rose-500"
                    : "border-neutral-200 text-neutral-600 hover:bg-neutral-50"
                }`}
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? "fill-rose-500" : ""}`} />
              </button>

              <button
                onClick={() => {
                  if (typeof navigator !== "undefined" && navigator.clipboard) {
                    navigator.clipboard.writeText(window.location.href);
                    alert("Product link copied to clipboard!");
                  }
                }}
                aria-label="Share product"
                className="p-3.5 rounded-2xl border border-neutral-200 text-neutral-600 hover:bg-neutral-50 transition-colors"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Value Props & Trust Badges */}
          <div className="pt-4 border-t border-neutral-100 grid grid-cols-3 gap-2 text-center">
            <div className="p-3 rounded-xl bg-neutral-50 text-[11px] space-y-1">
              <Truck className="w-4 h-4 mx-auto text-neutral-700" />
              <p className="font-semibold text-neutral-800">Express Delivery</p>
              <p className="text-neutral-400 text-[10px]">2-4 Days nationwide</p>
            </div>
            <div className="p-3 rounded-xl bg-neutral-50 text-[11px] space-y-1">
              <ShieldCheck className="w-4 h-4 mx-auto text-neutral-700" />
              <p className="font-semibold text-neutral-800">Genuine Brand</p>
              <p className="text-neutral-400 text-[10px]">100% Authentic</p>
            </div>
            <div className="p-3 rounded-xl bg-neutral-50 text-[11px] space-y-1">
              <RotateCcw className="w-4 h-4 mx-auto text-neutral-700" />
              <p className="font-semibold text-neutral-800">7-Day Returns</p>
              <p className="text-neutral-400 text-[10px]">No questions asked</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs: Specs & Reviews */}
      <div className="mt-16 sm:mt-24 pt-10 border-t border-neutral-100">
        <div className="flex items-center gap-6 border-b border-neutral-100 pb-3 mb-8">
          <button
            onClick={() => setActiveTab("specs")}
            className={`text-sm font-bold tracking-tight pb-2 border-b-2 transition-colors ${
              activeTab === "specs"
                ? "border-neutral-900 text-neutral-900"
                : "border-transparent text-neutral-400 hover:text-neutral-700"
            }`}
          >
            Product Specifications
          </button>
          <button
            onClick={() => setActiveTab("reviews")}
            className={`text-sm font-bold tracking-tight pb-2 border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === "reviews"
                ? "border-neutral-900 text-neutral-900"
                : "border-transparent text-neutral-400 hover:text-neutral-700"
            }`}
          >
            <span>Customer Reviews</span>
            <span className="text-xs bg-neutral-100 px-2 py-0.5 rounded-full text-neutral-600">
              {product.reviews?.length || 0}
            </span>
          </button>
        </div>

        {/* Tab 1: Specifications */}
        {activeTab === "specs" && (
          <div className="max-w-3xl">
            {product.specs && product.specs.length > 0 ? (
              <div className="rounded-2xl border border-neutral-100 overflow-hidden divide-y divide-neutral-100">
                {product.specs.map((spec, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-3 p-4 text-xs sm:text-sm bg-white odd:bg-neutral-50/50"
                  >
                    <span className="font-semibold text-neutral-600">{spec.name}</span>
                    <span className="col-span-2 text-neutral-900 font-medium">
                      {spec.value}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-neutral-400 italic">
                Standard manufacturer specifications apply.
              </p>
            )}
          </div>
        )}

        {/* Tab 2: Reviews */}
        {activeTab === "reviews" && (
          <div className="max-w-3xl space-y-6">
            {product.reviews && product.reviews.length > 0 ? (
              product.reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-5 rounded-2xl bg-neutral-50/70 border border-neutral-100 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-neutral-900">
                        {rev.userName}
                      </span>
                      {rev.verifiedPurchase && (
                        <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                          Verified Buyer
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-neutral-400">{rev.date}</span>
                  </div>

                  <div className="flex items-center gap-1 text-amber-400">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                    ))}
                  </div>

                  <h5 className="text-xs font-bold text-neutral-900">{rev.title}</h5>
                  <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                    {rev.comment}
                  </p>
                </div>
              ))
            ) : (
              <div className="py-10 text-center bg-neutral-50 rounded-2xl p-6 text-neutral-500 text-xs">
                No reviews yet for this product. Be the first verified buyer to leave feedback!
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
