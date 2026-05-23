"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

interface Product {
  id: number;
  name: string;
  description: string;
  price: string | number;
  stock: number;
  status: string;
  image?: string | null;
}

const FILTER_OPTIONS = [
  { label: "All Products", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Verified", value: "verified" },
  { label: "Rejected", value: "rejected" },
];

function getStatusStyles(status: string) {
  switch (status) {
    case "verified":
      return "bg-green-100 text-green-700 border-green-200";
    case "pending":
      return "bg-yellow-100 text-yellow-700 border-yellow-200";
    case "rejected":
      return "bg-red-100 text-red-700 border-red-200";
    default:
      return "bg-gray-100 text-gray-700 border-gray-200";
  }
}

function getStockStyles(stock: number) {
  if (stock > 5) return "bg-green-100 text-green-700 border-green-200";
  if (stock > 0) return "bg-yellow-100 text-yellow-700 border-yellow-200";
  return "bg-red-100 text-red-700 border-red-200";
}

function getStockLabel(stock: number) {
  if (stock > 5) return "In Stock";
  if (stock > 0) return "Low Stock";
  return "Out of Stock";
}

function formatStatus(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export default function VendorProducts() {
  const { data: session, status } = useSession();
  const token = session?.accessToken;
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = async () => {
    if (!token) return;

    setLoading(true);
    setError(null);

    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";
      let url = `${API_BASE_URL}/api/vendor/products/`;

      if (filter === "verified") url += "?status=verified";
      else if (filter === "pending") url += "?status=pending";
      else if (filter === "rejected") url += "?status=rejected";

      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(errorData?.error || "Failed to fetch products.");
      }

      const data = await res.json();
      const normalizedData = Array.isArray(data) ? data : data.products || data.results || [];

      setProducts(normalizedData);
    } catch (error) {
      console.error("Error fetching products:", error);
      setProducts([]);
      setError("Could not load your products. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === "authenticated" && session?.user?.role === "vendor" && token) {
      fetchProducts();
    }

    if (status === "unauthenticated") {
      setLoading(false);
      setError("You must be logged in to view your products.");
    }
  }, [status, session, token, filter]);

  const verifiedCount = products.filter((product) => product.status === "verified").length;
  const pendingCount = products.filter((product) => product.status === "pending").length;
  const lowStockCount = products.filter((product) => product.stock > 0 && product.stock <= 5).length;

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="bg-gradient-to-r from-green-600 to-green-500 rounded-lg p-8 text-white shadow-lg">
          <h1 className="text-4xl font-bold mb-2">My Products</h1>
          <p className="text-green-100">Loading your product catalogue...</p>
        </div>

        <div className="bg-white border border-green-200 rounded-lg shadow p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/3" />
            <div className="h-12 bg-gray-200 rounded" />
            <div className="h-12 bg-gray-200 rounded" />
            <div className="h-12 bg-gray-200 rounded" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-r from-green-600 to-green-500 rounded-lg p-8 text-white shadow-lg">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold mb-2">My Products</h1>
            <p className="text-green-100">
              View your submitted products and track their approval status.
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
                {products.length} products
              </div>

              <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
                {verifiedCount} verified
              </div>

              <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
                {pendingCount} pending
              </div>

              <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
                {lowStockCount} low stock
              </div>
            </div>
          </div>

          <button
            onClick={() => router.push("/dashboard/vendor/products/create")}
            className="rounded-lg bg-white px-5 py-2.5 font-semibold text-green-700 shadow hover:bg-green-50 transition"
          >
            Add Product
          </button>
        </div>
      </div>

      <div className="bg-white border border-green-200 rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Product Catalogue</h2>
            <p className="text-gray-600 mt-1">
              Filter products by approval status and monitor stock levels.
            </p>
          </div>

          <div className="flex gap-3">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              {FILTER_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <button
              onClick={fetchProducts}
              className="px-5 py-2.5 rounded-lg text-green-700 bg-green-50 border border-green-200 font-semibold hover:bg-green-100 transition"
            >
              Refresh
            </button>
          </div>
        </div>

        {error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-6 text-center">
            {error}
          </div>
        ) : products.length === 0 ? (
          <div className="bg-gray-50 border border-dashed border-gray-300 rounded-lg p-10 text-center">
            <div className="text-5xl mb-4">📦</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No products found</h3>
            <p className="text-gray-600 mb-5">
              Products you create will appear here once submitted.
            </p>
            <button
              onClick={() => router.push("/dashboard/vendor/products/create")}
              className="px-5 py-2.5 rounded-lg bg-green-600 text-white font-semibold hover:bg-green-700 transition"
            >
              Create your first product
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border border-gray-200 rounded-lg overflow-hidden">
              <thead>
                <tr className="bg-gray-100 text-left text-gray-700">
                  <th className="px-4 py-3 border-b">Product</th>
                  <th className="px-4 py-3 border-b">Description</th>
                  <th className="px-4 py-3 border-b">Price</th>
                  <th className="px-4 py-3 border-b">Stock</th>
                  <th className="px-4 py-3 border-b">Stock Status</th>
                  <th className="px-4 py-3 border-b">Approval</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr key={product.id} className="bg-white hover:bg-gray-50 transition">
                    <td className="px-4 py-3 border-b">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden flex items-center justify-center flex-shrink-0">
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-2xl">🌿</span>
                          )}
                        </div>

                        <div>
                          <p className="font-semibold text-gray-900">{product.name}</p>
                          <p className="text-xs text-gray-500">Product ID: {product.id}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3 border-b text-gray-600 max-w-xs">
                      <p className="line-clamp-2">
                        {product.description || "No description provided."}
                      </p>
                    </td>

                    <td className="px-4 py-3 border-b text-gray-700 font-medium">
                      £{Number(product.price).toFixed(2)}
                    </td>

                    <td className="px-4 py-3 border-b text-gray-700">
                      {product.stock}
                    </td>

                    <td className="px-4 py-3 border-b">
                      <span
                        className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${getStockStyles(
                          product.stock
                        )}`}
                      >
                        {getStockLabel(product.stock)}
                      </span>
                    </td>

                    <td className="px-4 py-3 border-b">
                      <span
                        className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold capitalize ${getStatusStyles(
                          product.status
                        )}`}
                      >
                        {formatStatus(product.status || "unknown")}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
