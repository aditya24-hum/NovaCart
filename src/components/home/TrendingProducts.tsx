import Link from "next/link";
import { Product } from "@/types";
import ProductCard from "@/components/ui/ProductCard";
import { Flame, ArrowRight } from "lucide-react";

interface TrendingProductsProps {
  products: Product[];
}

export default function TrendingProducts({ products }: TrendingProductsProps) {
  if (!products || products.length === 0) return null;

  return (
    <section className="py-16 sm:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full mb-2">
              <Flame className="w-3.5 h-3.5" />
              <span>Community Favorites</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-900">
              Trending This Week
            </h2>
            <p className="text-xs sm:text-sm text-neutral-500 mt-1 max-w-lg">
              Most requested desk accessories and sound gear among designers, developers, and audiophiles.
            </p>
          </div>

          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200/80 text-neutral-900 transition-colors"
          >
            <span>See All Trending</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Product Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
