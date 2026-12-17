"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import ProductCard from "@/components/ProductCard";

interface Product {
  id: number;
  name: string;
  description?: string | null;
  price: string | number;
  vendor_name?: string;
  category_name?: string;
  eco_score?: number;
  average_rating?: number;
  review_count?: number;
  co2_saved?: number;
  image?: string | null;
  featured?: boolean;
  eco_score_explanation?: string | null;
}

interface Category {
  id: number;
  name: string;
}

const selectClass =
  "w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500";

export default function BrowseProductsPage() {
  const { data: session } = useSession();
  const token = session?.accessToken;

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [loading, setLoading] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [filterPrice, setFilterPrice] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("newest");
  const [minEcoScore, setMinEcoScore] = useState(0);

  const [savedProducts, setSavedProducts] = useState<number[]>([]);
  const [cartProducts, setCartProducts] = useState<number[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("savedProducts");
    let parsed: Product[] = [];

    if (saved && saved.trim().startsWith("[")) {
      try {
        const arr = JSON.parse(saved);
        parsed = Array.isArray(arr) ? arr : [];
      } catch {
        localStorage.removeItem("savedProducts");
        parsed = [];
      }
    } else {
      localStorage.removeItem("savedProducts");
    }

    setSavedProducts(parsed.map((product) => product.id));
  }, []);

  const fetchCategories = async () => {
    setLoadingCategories(true);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/categories/`);

      if (!res.ok) {
        throw new Error("Failed to fetch categories.");
      }

      const data = await res.json();
      const normalizedData = Array.isArray(data) ? data : data.results || [];

      setCategories(normalizedData);
    } catch (err) {
      console.error("Failed to fetch categories:", err);
    } finally {
      setLoadingCategories(false);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);

    try {
      let url = `${process.env.NEXT_PUBLIC_API_URL}/api/products/`;
      const params = new URLSearchParams();

      if (filterCategory !== "all") params.append("category", filterCategory);
      if (filterPrice !== "all") params.append("price__lte", filterPrice);

      if (sortBy === "price_low") params.append("ordering", "price");
      else if (sortBy === "price_high") params.append("ordering", "-price");
      else params.append("ordering", "-created_at");

      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const res = await fetch(url);

      if (!res.ok) {
        throw new Error("Failed to load products.");
      }

      const data = await res.json();
      const productsList = data.results || data;

      setProducts(Array.isArray(productsList) ? productsList : []);
    } catch (err) {
      console.error("Product fetch error:", err);
      setError("Failed to load products.");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [filterCategory, filterPrice, sortBy]);

  const toggleSaveProduct = (product: Product) => {
    const saved = localStorage.getItem("savedProducts");
    let savedList: Product[] = [];

    if (saved && saved.trim().startsWith("[")) {
      try {
        const parsed = JSON.parse(saved);
        savedList = Array.isArray(parsed) ? parsed : [];
      } catch {
        localStorage.removeItem("savedProducts");
        savedList = [];
      }
    }

    const exists = savedList.some((savedProduct) => savedProduct.id === product.id);

    const updated = exists
      ? savedList.filter((savedProduct) => savedProduct.id !== product.id)
      : [...savedList, product];

    localStorage.setItem("savedProducts", JSON.stringify(updated));
    setSavedProducts(updated.map((savedProduct) => savedProduct.id));
  };

  const toggleCart = async (productId: number) => {
    if (!token) {
      alert("Please log in to update your cart.");
      return;
    }

    const isInCart = cartProducts.includes(productId);
    const endpoint = isInCart ? "remove" : "add";

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/cart/${endpoint}/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ product_id: productId, quantity: 1 }),
        }
      );

      if (!res.ok) {
        throw new Error("Cart update failed.");
      }

      const updated = isInCart
        ? cartProducts.filter((id) => id !== productId)
        : [...cartProducts, productId];

      setCartProducts(updated);
    } catch (error) {
      console.error("Cart update error:", error);
      alert("Could not update cart. Please try again.");
    }
  };

  const filteredProducts = products.filter(
    (product) => (product.eco_score ?? 0) >= minEcoScore
  );

  const averageEcoScore =
    filteredProducts.length > 0
      ? filteredProducts.reduce(
          (sum, product) =>
            sum + (typeof product.eco_score === "number" ? product.eco_score : 0),
          0
        ) / filteredProducts.length
      : 0;

  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-r from-green-600 to-green-500 rounded-lg p-8 text-white shadow-lg">
        <h1 className="text-4xl font-bold mb-2">Browse Eco-Friendly Products</h1>
        <p className="text-green-100">
          Discover sustainable products with transparent eco-scores.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            {filteredProducts.length} products shown
          </div>

          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            {savedProducts.length} saved
          </div>

          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            Average EcoScore: {filteredProducts.length ? averageEcoScore.toFixed(1) : "0.0"}
          </div>
        </div>
      </div>

      <div className="bg-white border border-green-200 rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Product Filters</h2>
            <p className="text-gray-600 mt-1">
              Narrow down products by category, price, EcoScore, or sorting.
            </p>
          </div>

          <button
            onClick={fetchProducts}
            className="px-5 py-2.5 rounded-lg text-green-700 bg-green-50 border border-green-200 font-semibold hover:bg-green-100 transition"
          >
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Category
            </label>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className={selectClass}
              disabled={loadingCategories}
            >
              <option value="all">All Categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Price
            </label>
            <select
              value={filterPrice}
              onChange={(e) => setFilterPrice(e.target.value)}
              className={selectClass}
            >
              <option value="all">All Prices</option>
              <option value="50">Under £50</option>
              <option value="100">Under £100</option>
              <option value="200">Under £200</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Min EcoScore
            </label>
            <select
              value={minEcoScore}
              onChange={(e) => setMinEcoScore(Number(e.target.value))}
              className={selectClass}
            >
              {[0, 20, 40, 60, 80].map((score) => (
                <option key={score} value={score}>
                  {score}+
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Sort By
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className={selectClass}
            >
              <option value="newest">Newest</option>
              <option value="price_low">Price: Low to High</option>
              <option value="price_high">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-6 text-center font-semibold">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white border border-green-200 rounded-lg shadow p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="p-6 bg-white rounded-lg border border-gray-200 shadow animate-pulse"
              >
                <div className="w-full h-48 bg-gray-200 rounded-lg mb-4" />
                <div className="h-5 bg-gray-200 rounded w-2/3 mb-3" />
                <div className="h-4 bg-gray-200 rounded w-full mb-2" />
                <div className="h-4 bg-gray-200 rounded w-4/5 mb-4" />
                <div className="flex justify-between items-center">
                  <div className="h-5 bg-gray-200 rounded w-20" />
                  <div className="h-6 bg-gray-200 rounded-full w-28" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white border border-green-200 rounded-lg shadow p-10 text-center">
          <div className="text-5xl mb-4">🌿</div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">
            No products found
          </h3>
          <p className="text-gray-600">
            Try adjusting your filters to see more products.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-green-200 rounded-lg shadow p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isSaved={savedProducts.includes(product.id)}
                isInCart={cartProducts.includes(product.id)}
                onToggleSave={() => toggleSaveProduct(product)}
                onToggleCart={() => toggleCart(product.id)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
