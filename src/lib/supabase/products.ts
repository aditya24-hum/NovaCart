import { createStaticClient } from "@/lib/supabase/static";
import { Product, Category } from "@/types";

export interface DatabaseCategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  is_active: boolean;
  created_at: string;
}

export interface DatabaseProductRow {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  original_price: number | null;
  stock: number;
  images: string[] | null;
  specifications: {
    badge?: "Trending" | "New" | "Sale" | "Best Seller";
    shortDescription?: string;
    features?: string[];
    specs?: { name: string; value: string }[];
  } | null;
  rating: number;
  review_count: number;
  is_featured: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  category?: DatabaseCategoryRow | null;
}

/**
 * Transforms a raw Supabase PostgreSQL product row into the unified frontend Product type.
 */
export function mapDatabaseProductToProduct(
  row: DatabaseProductRow,
  categoryMap?: Map<string, DatabaseCategoryRow>
): Product {
  const category =
    row.category || (categoryMap ? categoryMap.get(row.category_id) : null);

  const images = row.images && row.images.length > 0 ? row.images : [];
  const primaryImage =
    images.length > 0
      ? images[0]
      : "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80";

  const originalPrice = row.original_price ? Number(row.original_price) : undefined;
  const currentPrice = Number(row.price);

  let discountPercentage: number | undefined;
  if (originalPrice && originalPrice > currentPrice) {
    discountPercentage = Math.round(
      ((originalPrice - currentPrice) / originalPrice) * 100
    );
  }

  const specsJson = row.specifications || {};

  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    category: category?.name || "General Tech",
    categorySlug: category?.slug || "general",
    price: currentPrice,
    originalPrice,
    discountPercentage,
    rating: Number(row.rating) || 5.0,
    reviewCount: Number(row.review_count) || 0,
    image: primaryImage,
    images: images.length > 0 ? images : [primaryImage],
    badge: specsJson.badge,
    inStock: row.stock > 0,
    stockCount: row.stock,
    shortDescription:
      specsJson.shortDescription ||
      row.description?.slice(0, 120) ||
      row.name,
    description: row.description || undefined,
    features: specsJson.features || [],
    specs: specsJson.specs || [],
  };
}

/**
 * Fetches all active categories from Supabase PostgreSQL.
 */
export async function getCategories(): Promise<Category[]> {
  const supabase = createStaticClient();

  const { data: categories, error } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("name", { ascending: true });

  if (error) {
    console.error("Error fetching categories from Supabase:", error.message);
    return [];
  }

  // Count products in each category
  const { data: products } = await supabase
    .from("products")
    .select("category_id")
    .eq("is_active", true);

  const countByCat = new Map<string, number>();
  products?.forEach((p) => {
    countByCat.set(p.category_id, (countByCat.get(p.category_id) || 0) + 1);
  });

  return (categories || []).map((cat: DatabaseCategoryRow) => ({
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    iconName: cat.slug,
    image:
      cat.image_url ||
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80",
    itemCount: countByCat.get(cat.id) || 0,
  }));
}

/**
 * Fetches all active products from Supabase PostgreSQL, joining category data.
 */
export async function getProducts(options?: {
  featuredOnly?: boolean;
  categorySlug?: string;
  limit?: number;
}): Promise<Product[]> {
  const supabase = createStaticClient();

  // First fetch active categories to create lookup map
  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true);

  const categoryMap = new Map<string, DatabaseCategoryRow>();
  categories?.forEach((c: DatabaseCategoryRow) => {
    categoryMap.set(c.id, c);
  });

  // Query active products
  let query = supabase
    .from("products")
    .select("*")
    .eq("is_active", true);

  if (options?.featuredOnly) {
    query = query.eq("is_featured", true);
  }

  if (options?.limit) {
    query = query.limit(options.limit);
  }

  query = query.order("created_at", { ascending: false });

  const { data: products, error } = await query;

  if (error) {
    console.error("Error fetching products from Supabase:", error.message);
    return [];
  }

  let mapped = (products || []).map((row: DatabaseProductRow) =>
    mapDatabaseProductToProduct(row, categoryMap)
  );

  if (options?.categorySlug && options.categorySlug !== "all") {
    mapped = mapped.filter(
      (p) => p.categorySlug.toLowerCase() === options.categorySlug?.toLowerCase()
    );
  }

  return mapped;
}

/**
 * Fetches a single active product by its unique slug.
 */
export async function getProductBySlug(slug: string): Promise<Product | null> {
  const supabase = createStaticClient();

  const { data: product, error } = await supabase
    .from("products")
    .select("*, category:categories(*)")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error || !product) {
    if (error) console.error("Error fetching product by slug:", error.message);
    return null;
  }

  return mapDatabaseProductToProduct(product as DatabaseProductRow);
}
