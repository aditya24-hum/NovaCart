import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import WishlistPageContent from "@/components/wishlist/WishlistPageContent";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Wishlist — NovaCart",
  description: "View and manage your saved tech essentials.",
};

export default function WishlistPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-neutral-900">
      <Navbar />

      <main className="flex-1">
        <WishlistPageContent />
      </main>

      <Footer />
    </div>
  );
}
