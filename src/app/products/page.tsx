import { Suspense } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ProductsClient from "@/components/products/ProductsClient";
import { getProducts, getCategories } from "@/lib/supabase/products";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Products Catalog — NovaCart",
  description:
    "Explore our complete range of premium audio gear, mechanical keyboards, studio optics, and minimalist desk setups.",
};

export const instant = false;

export default async function ProductsPage() {
  const [products, categories] = await Promise.all([
    getProducts(),
    getCategories(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-white text-neutral-900">
      <Navbar />

      <main className="flex-1">
        <Suspense
          fallback={
            <div className="max-w-7xl mx-auto px-4 py-20 text-center text-sm text-neutral-400">
              Loading NovaCart catalog from Supabase...
            </div>
          }
        >
          <ProductsClient
            initialProducts={products}
            initialCategories={categories}
          />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
