import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Hero from "@/components/home/Hero";
import CategoryGrid from "@/components/home/CategoryGrid";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import PromoBanner from "@/components/home/PromoBanner";
import TrendingProducts from "@/components/home/TrendingProducts";
import Testimonials from "@/components/home/Testimonials";
import Newsletter from "@/components/home/Newsletter";
import { getProducts, getCategories } from "@/lib/supabase/products";

export const instant = false;

export default async function Home() {
  const [allProducts, categories] = await Promise.all([
    getProducts(),
    getCategories(),
  ]);

  const featured = allProducts.filter((p) => p.badge === "Best Seller" || p.rating >= 4.8).slice(0, 4);
  const trending = allProducts.slice(4, 8);

  return (
    <div className="min-h-screen flex flex-col bg-white text-neutral-900 selection:bg-neutral-900 selection:text-white">
      {/* Premium Navigation */}
      <Navbar />

      {/* Main Content Sections */}
      <main className="flex-1">
        {/* 1. Hero Section */}
        <Hero />

        {/* 2. Shop By Category (Live Supabase Categories) */}
        <CategoryGrid categories={categories} />

        {/* 3. Featured Flagships (Live Supabase Products) */}
        <FeaturedProducts products={featured} />

        {/* 4. Special Offers Promo Banner */}
        <PromoBanner />

        {/* 5. Trending Products (Live Supabase Products) */}
        <TrendingProducts products={trending.length > 0 ? trending : allProducts.slice(0, 4)} />

        {/* 6. Customer Testimonials */}
        <Testimonials />

        {/* 7. Newsletter Section */}
        <Newsletter />
      </main>

      {/* Modern Multi-Column Footer with Trust Guarantees */}
      <Footer />
    </div>
  );
}
