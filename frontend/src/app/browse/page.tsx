"use client";

import { useEffect, useState } from "react";
import ProductCard from "@/components/ProductCard";
import { useRouter } from "next/navigation";
interface Product {
  id: number;
  name: string;
  description?: string | null;
  price: number;
  vendor_name?: string;
  category_name?: string;
  eco_score?: number;
  average_rating?: number;
  review_count?: number;
  co2_saved?: number;
  image?: string | null;
  featured?: boolean;
}

interface Category {
  id: number;
  name: string;
}

export default function PublicBrowsePage() {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [filterPrice, setFilterPrice] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("newest");
  const [minEcoScore, setMinEcoScore] = useState(0);

  // Local-only states
  const [savedProducts, setSavedProducts] = useState<number[]>([]);

  const requireLogin = () => {
    router.push("/login");
  };

  // Load saved products from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("savedProducts");
    let parsed: Product[] = [];
    if (saved && saved.trim().startsWith("[")) {
      try {
        const arr = JSON.parse(saved);
        parsed = Array.isArray(arr) ? arr : [];
      } catch (e) {
        localStorage.removeItem("savedProducts");
        parsed = [];
      }
    } else {
      localStorage.removeItem("savedProducts");
    }
    setSavedProducts(parsed.map((p: Product) => p.id));
  }, []);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterCategory, filterPrice, sortBy]);

  const fetchCategories = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/categories/`);
      const data = await res.json();
      setCategories(data);
    } catch (err) {
      console.error("Failed to fetch categories:", err);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      let url = `${process.env.NEXT_PUBLIC_API_URL}/api/products/`;
      const params = new URLSearchParams();

      if (filterCategory !== "all") params.append("category", filterCategory);
      if (filterPrice !== "all") params.append("price__lte", filterPrice);

      if (sortBy === "price_low") params.append("ordering", "price");
      else if (sortBy === "price_high") params.append("ordering", "-price");
      else params.append("ordering", "-created_at");

      if (params.toString()) url += `?${params.toString()}`;

      const res = await fetch(url);
      const data = await res.json();
      const productsList = data.results || data;
      setProducts(Array.isArray(productsList) ? productsList : []);
    } catch (err) {
      setError("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  const toggleSaveProduct = (product: Product) => {
    const saved = localStorage.getItem("savedProducts");
    let savedList: Product[] = [];

    if (saved && saved.trim().startsWith("[")) {
      try {
        const parsed = JSON.parse(saved);
        savedList = Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        localStorage.removeItem("savedProducts");
        savedList = [];
      }
    }

    const exists = savedList.some((p) => p.id === product.id);
    const updated = exists
      ? savedList.filter((p) => p.id !== product.id)
      : [...savedList, product];

    localStorage.setItem("savedProducts", JSON.stringify(updated));
    setSavedProducts(updated.map((p) => p.id));
  };

  // --- EcoScore Filtering ---
  const filteredProducts = products.filter(
    (product) => (product.eco_score ?? 0) >= minEcoScore
  );

  return (
    <div className="space-y-6 bg-gray-50 min-h-screen p-6">
      <div className="bg-gradient-to-r from-green-600 to-green-500 rounded-lg p-8 text-white shadow-lg text-center">
        <h1 className="text-3xl font-bold">Browse Eco-Friendly Products</h1>
        <p className="text-green-100 mt-2">
          Discover sustainable products with transparent eco-scores
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg border border-gray-200 shadow flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Filter by Category
          </label>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-700"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Filter by Price
          </label>
          <select
            value={filterPrice}
            onChange={(e) => setFilterPrice(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-700"
          >
            <option value="all">All Prices</option>
            <option value="50">Under £50</option>
            <option value="100">Under £100</option>
            <option value="200">Under £200</option>
          </select>
        </div>

        {/* EcoScore Filter */}
        <div className="flex-1">
          <label htmlFor="ecoScore" className="block text-sm font-medium text-gray-700 mb-2">
            Min EcoScore:
          </label>
          <select
            id="ecoScore"
            value={minEcoScore}
            onChange={e => setMinEcoScore(Number(e.target.value))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-700"
          >
            {[0, 20, 40, 60, 80].map(score => (
              <option key={score} value={score}>
                {score}+
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Sort By
          </label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-700"
          >
            <option value="newest">Newest</option>
            <option value="price_low">Price: Low to High</option>
            <option value="price_high">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Product Cards */}
      {!loading && filteredProducts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isSaved={savedProducts.includes(product.id)}
              onToggleSave={requireLogin}
            />
          ))}
        </div>
      )}

      {loading && <p>Loading products...</p>}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700 font-semibold">⚠️ {error}</p>
        </div>
      )}

      {!loading && !error && filteredProducts.length === 0 && (
        <div className="text-center py-16 bg-gray-50 border border-gray-200 rounded-lg">
          <div className="text-5xl mb-3">🌿</div>
          <p className="text-gray-600 text-lg">No products found</p>
          <p className="text-gray-500 text-sm mt-2">
            Try adjusting your filters
          </p>
        </div>
      )}
    </div>
  );
}