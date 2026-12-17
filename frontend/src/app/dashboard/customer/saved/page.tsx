"use client";

import { useEffect, useState } from "react";
import ProductCard from "@/components/ProductCard";
import { useRouter } from "next/navigation";

interface Product {
  id: number;
  name: string;
  description?: string | null;
  price: string | number;
  eco_score?: number;
  average_rating?: number;
  review_count?: number;
  co2_saved?: number;
  image?: string | null;
  featured?: boolean;
  eco_score_explanation?: string | null;
}

export default function SavedProductsPage() {
  const router = useRouter();

  const [savedProducts, setSavedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const loadSavedProducts = () => {
    setLoading(true);

    try {
      const saved = localStorage.getItem("savedProducts");

      if (!saved || !saved.trim().startsWith("[")) {
        localStorage.removeItem("savedProducts");
        setSavedProducts([]);
        return;
      }

      const parsed = JSON.parse(saved);
      const products = Array.isArray(parsed) ? parsed : [];

      setSavedProducts(products);
    } catch (error) {
      console.error("Failed to load saved products:", error);
      localStorage.removeItem("savedProducts");
      setSavedProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSavedProducts();
  }, []);

  const removeSavedProduct = (productId: number) => {
    const updated = savedProducts.filter((product) => product.id !== productId);

    localStorage.setItem("savedProducts", JSON.stringify(updated));
    setSavedProducts(updated);
  };

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="bg-gradient-to-r from-green-600 to-green-500 rounded-lg p-8 text-white shadow-lg">
          <h1 className="text-4xl font-bold mb-2">Saved Products</h1>
          <p className="text-green-100">
            Loading your favourite eco-friendly products...
          </p>
        </div>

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
      </div>
    );
  }

  const averageEcoScore =
    savedProducts.length > 0
      ? savedProducts.reduce(
          (sum, product) =>
            sum + (typeof product.eco_score === "number" ? product.eco_score : 0),
          0
        ) / savedProducts.length
      : 0;

  const totalCO2Saved = savedProducts.reduce(
    (sum, product) =>
      sum + (typeof product.co2_saved === "number" ? product.co2_saved : 0),
    0
  );

  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-r from-green-600 to-green-500 rounded-lg p-8 text-white shadow-lg">
        <h1 className="text-4xl font-bold mb-2">Saved Products</h1>
        <p className="text-green-100">
          Your favourite sustainable products in one place.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            {savedProducts.length} saved
          </div>

          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            Average EcoScore:{" "}
            {savedProducts.length > 0 ? averageEcoScore.toFixed(1) : "0.0"}
          </div>

          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            CO₂ saved: {totalCO2Saved.toFixed(2)} kg
          </div>
        </div>
      </div>

      <div className="bg-white border border-green-200 rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Favourite Products
            </h2>
            <p className="text-gray-600 mt-1">
              Products you have saved for quick access later.
            </p>
          </div>

          <button
            onClick={loadSavedProducts}
            className="px-5 py-2.5 rounded-lg text-green-700 bg-green-50 border border-green-200 font-semibold hover:bg-green-100 transition"
          >
            Refresh List
          </button>
        </div>

        {savedProducts.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-3">🌱</div>
            <p className="text-gray-600 text-lg">No saved products yet</p>
            <p className="text-gray-500 text-sm mt-2">
              Browse products and click the save button to add them here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {savedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isSaved={true}
                onToggleSave={() => removeSavedProduct(product.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}