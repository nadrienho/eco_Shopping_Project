"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

type Product = {
  id: number;
  name: string;
  description: string;
  price: string | number;
  stock: number;
  status: string;
  image?: string | null;
};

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

export default function VendorStockPage() {
  const { data: session, status } = useSession();
  const token = session?.accessToken;

  const [products, setProducts] = useState<Product[]>([]);
  const [draftStock, setDraftStock] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(true);
  const [updatingProductId, setUpdatingProductId] = useState<number | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [filter, setFilter] = useState("all");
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

      const initialDrafts: Record<number, number> = {};
      normalizedData.forEach((product: Product) => {
        initialDrafts[product.id] = product.stock;
      });
      setDraftStock(initialDrafts);
    } catch (error) {
      console.error("Error fetching products:", error);
      setProducts([]);
      setError("Could not load product stock. Please try again.");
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
      setError("You must be logged in to manage stock.");
    }
  }, [status, session, token, filter]);

  async function updateStock(productId: number) {
    if (!token) {
      setStatusMessage("Session expired. Please log in again.");
      return;
    }

    const newStock = draftStock[productId] ?? 0;

    setUpdatingProductId(productId);
    setStatusMessage(null);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/vendor/products/${productId}/stock/`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ stock: newStock }),
        }
      );

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        console.error("Failed to update stock:", data);
        throw new Error(data?.error || "Failed to update stock.");
      }

      setProducts((prev) =>
        prev.map((product) =>
          product.id === productId ? { ...product, stock: newStock } : product
        )
      );

      setStatusMessage("Stock updated successfully.");
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (error) {
      console.error("Failed to update stock:", error);
      setStatusMessage("Could not update stock.");
      setTimeout(() => setStatusMessage(null), 3000);
    } finally {
      setUpdatingProductId(null);
    }
  }

  const totalStock = products.reduce((sum, product) => sum + product.stock, 0);
  const lowStockCount = products.filter((product) => product.stock > 0 && product.stock <= 5).length;
  const outOfStockCount = products.filter((product) => product.stock === 0).length;

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="bg-gradient-to-r from-green-600 to-green-500 rounded-lg p-8 text-white shadow-lg">
          <h1 className="text-4xl font-bold mb-2">Stock Management</h1>
          <p className="text-green-100">Loading product stock...</p>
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
        <h1 className="text-4xl font-bold mb-2">Stock Management</h1>
        <p className="text-green-100">
          View and update stock levels for your product catalogue.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            {products.length} products
          </div>

          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            {totalStock} total units
          </div>

          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            {lowStockCount} low stock
          </div>

          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            {outOfStockCount} out of stock
          </div>
        </div>
      </div>

      <div className="bg-white border border-green-200 rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Inventory</h2>
            <p className="text-gray-600 mt-1">
              Adjust stock quantities and keep your listings accurate.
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

        {statusMessage && (
          <div
            className={`mb-6 rounded-lg border p-4 text-sm font-semibold ${
              statusMessage.includes("successfully")
                ? "bg-green-50 border-green-200 text-green-700"
                : "bg-red-50 border-red-200 text-red-700"
            }`}
          >
            {statusMessage}
          </div>
        )}

        {error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-6 text-center">
            {error}
          </div>
        ) : products.length === 0 ? (
          <div className="bg-gray-50 border border-dashed border-gray-300 rounded-lg p-10 text-center">
            <div className="text-5xl mb-4">📦</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No stock to manage</h3>
            <p className="text-gray-600">
              Your products will appear here after you create them.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border border-gray-200 rounded-lg overflow-hidden">
              <thead>
                <tr className="bg-gray-100 text-left text-gray-700">
                  <th className="px-4 py-3 border-b">Product</th>
                  <th className="px-4 py-3 border-b">Current Stock</th>
                  <th className="px-4 py-3 border-b">New Stock</th>
                  <th className="px-4 py-3 border-b">Stock Status</th>
                  <th className="px-4 py-3 border-b">Product Status</th>
                  <th className="px-4 py-3 border-b">Update</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => {
                  const isUpdating = updatingProductId === product.id;
                  const hasChanged = draftStock[product.id] !== product.stock;

                  return (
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

                      <td className="px-4 py-3 border-b text-gray-700">
                        {product.stock}
                      </td>

                      <td className="px-4 py-3 border-b">
                        <input
                          type="number"
                          min={0}
                          value={draftStock[product.id] ?? product.stock}
                          onChange={(e) =>
                            setDraftStock((prev) => ({
                              ...prev,
                              [product.id]: Number(e.target.value),
                            }))
                          }
                          className="w-28 rounded-lg border border-gray-300 px-3 py-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                        />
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

                      <td className="px-4 py-3 border-b">
                        <button
                          onClick={() => updateStock(product.id)}
                          disabled={isUpdating || !hasChanged}
                          className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                            isUpdating || !hasChanged
                              ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                              : "bg-green-600 text-white hover:bg-green-700"
                          }`}
                        >
                          {isUpdating ? "Saving..." : "Save"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
