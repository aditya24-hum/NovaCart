import Link from "next/link";
import { Product } from "@/types";
import ProductCard from "@/components/ui/ProductCard";
import { Sparkles, ArrowRight } from "lucide-react";

interface FeaturedProductsProps {
  products: Product[];
}

export default function FeaturedProducts({ products }: FeaturedProductsProps) {
  if (!products || products.length === 0) return null;

  return (
    <section className="py-16 sm:py-20 bg-neutral-50/60 border-y border-neutral-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Handpicked for Excellence</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-900">
              Featured Flagships
            </h2>
            <p className="text-xs sm:text-sm text-neutral-500 mt-1 max-w-lg">
              Precision acoustics, wearable monitors, and ergonomic tools setting the benchmark for performance.
            </p>
          </div>

          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-xl bg-white border border-neutral-200 text-neutral-800 hover:bg-neutral-50 shadow-sm transition-all"
          >
            <span>View All</span>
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
