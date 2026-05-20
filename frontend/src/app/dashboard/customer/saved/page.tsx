// frontend/src/app/dashboard/customer/saved/page.tsx
"use client";

import { useEffect, useState } from "react";
import ProductCard from "@/components/ProductCard";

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
}

export default function SavedProductsPage() {
  const [savedProducts, setSavedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSavedProducts();
  }, []);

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

  const removeSavedProduct = (productId: number) => {
    const updated = savedProducts.filter((product) => product.id !== productId);

    localStorage.setItem("savedProducts", JSON.stringify(updated));
    setSavedProducts(updated);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-green-600 to-green-500 rounded-lg p-8 text-white shadow-lg text-center">
          <h1 className="text-3xl font-bold">Saved Products</h1>
          <p className="text-green-100 mt-2">
            Loading your favourite eco-friendly products...
          </p>
        </div>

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
    );
  }

  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-r from-green-600 to-green-500 rounded-lg p-8 text-white shadow-lg text-center">
        <h1 className="text-3xl font-bold">Saved Products</h1>
        <p className="text-green-100 mt-2">
          Your favourite sustainable products in one place
        </p>

        <div className="mt-4 inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
          {savedProducts.length} saved
        </div>
      </div>

      {savedProducts.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-lg p-12 text-center shadow-sm">
          <div className="text-6xl mb-4">🤍</div>

          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            No saved products yet
          </h2>

          <p className="text-gray-600 max-w-md mx-auto">
            Tap the heart icon on products you like, and they will appear here
            for quick access later.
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
  );
}
