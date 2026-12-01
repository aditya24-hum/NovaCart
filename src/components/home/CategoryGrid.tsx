import Link from "next/link";
import Image from "next/image";
import { Category } from "@/types";
import { ArrowUpRight } from "lucide-react";

interface CategoryGridProps {
  categories: Category[];
}

export default function CategoryGrid({ categories }: CategoryGridProps) {
  if (!categories || categories.length === 0) return null;

  return (
    <section className="py-16 sm:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-xs uppercase tracking-wider font-semibold text-neutral-400">
              Curated Collections
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-900 mt-1">
              Shop by Category
            </h2>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-900 hover:text-neutral-600 transition-colors group"
          >
            <span>Explore All Categories</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/products?category=${cat.slug}`}
              className="group flex flex-col rounded-2xl overflow-hidden border border-neutral-100 bg-neutral-50/50 hover:bg-white hover:border-neutral-200 hover:shadow-md transition-all duration-300"
            >
              <div className="relative aspect-square w-full overflow-hidden bg-neutral-100">
                <Image
                  src={cat.image}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                  className="object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
                />
              </div>
              <div className="p-3.5 text-center">
                <h3 className="text-xs sm:text-sm font-semibold text-neutral-900 group-hover:text-neutral-600 transition-colors line-clamp-1">
                  {cat.name}
                </h3>
                <p className="text-[11px] text-neutral-400 mt-0.5">
                  {cat.itemCount} items
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
