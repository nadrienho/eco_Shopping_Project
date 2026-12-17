"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

type Product = {
  id: number;
  name: string;
  category?: { name: string };
  vendor?: string;
  vendor_name?: string;
  price: string | number;
  status: string;
  image?: string | null;
};

const FILTER_OPTIONS = [
  { label: "All Products", value: "all" },
  { label: "Pending Products", value: "pending" },
  { label: "Verified Products", value: "verified" },
  { label: "Rejected Products", value: "rejected" },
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

function formatStatus(status: string) {
  if (!status) return "Unknown";
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export default function ShopAdminProductsPage() {
  const { data: session, status } = useSession();
  const token = session?.accessToken;
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState<string | null>(null);
  const [processingIds, setProcessingIds] = useState<number[]>([]);

  const fetchProducts = async () => {
    if (!token) return;

    setLoading(true);
    setError(null);

    try {
      let url = `${process.env.NEXT_PUBLIC_API_URL}/api/shop_admin/products/`;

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
        throw new Error("Failed to load products.");
      }

      const data = await res.json();
      const normalizedData = Array.isArray(data)
        ? data
        : data.products || data.results || [];

      setProducts(normalizedData);
    } catch (error) {
      console.error("Product fetch error:", error);
      setProducts([]);
      setError("Could not load products.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === "authenticated") {
      fetchProducts();
    }

    if (status === "unauthenticated") {
      setLoading(false);
      setError("You must be logged in as a shop admin.");
    }
  }, [status, filter, token]);

  const pendingCount = products.filter((product) => product.status === "pending").length;
  const verifiedCount = products.filter((product) => product.status === "verified").length;
  const rejectedCount = products.filter((product) => product.status === "rejected").length;

  const startProcessing = (id: number) => setProcessingIds((p) => Array.from(new Set([...p, id])));
  const stopProcessing = (id: number) => setProcessingIds((p) => p.filter((x) => x !== id));
  const isProcessing = (id: number) => processingIds.includes(id);

  // Attempt to set product status to "rejected"
  const handleRemove = async (productId: number) => {
    if (!token) {
      setError("Not authenticated");
      return;
    }

    if (!confirm("Remove this product from the website? This will mark it as Rejected.")) {
      return;
    }

    startProcessing(productId);
    setError(null);

    try {
      // Try PATCH to the admin product endpoint. Adjust URL if your backend uses a different route.
      const url = `${process.env.NEXT_PUBLIC_API_URL}/api/shop_admin/products/${productId}/`;
      const res = await fetch(url, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: "rejected" }),
      });

      if (!res.ok) {
        // If PATCH isn't available, try a reject-specific endpoint (common patterns)
        const altUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/shop-admin/pending-products/${productId}/reject/`;
        const altRes = await fetch(altUrl, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
        if (!altRes.ok) throw new Error("Failed to reject product.");
      }

      // Optimistically update local state
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, status: "rejected" } : p))
      );
    } catch (err) {
      console.error("Failed to remove product:", err);
      setError("Could not remove product. See console for details.");
    } finally {
      stopProcessing(productId);
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="space-y-8">
        <div className="bg-gradient-to-r from-green-600 to-green-500 rounded-lg p-8 text-white shadow-lg">
          <h1 className="text-4xl font-bold mb-2">Product Management</h1>
          <p className="text-green-100">Loading product submissions...</p>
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
        <h1 className="text-4xl font-bold mb-2">Product Management</h1>
        <p className="text-green-100">
          Review, approve, and monitor products submitted by vendors.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            {products.length} products shown
          </div>

          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            {pendingCount} pending
          </div>

          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            {verifiedCount} verified
          </div>

          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            {rejectedCount} rejected
          </div>
        </div>
      </div>

      <div className="bg-white border border-green-200 rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Product Submissions
            </h2>
            <p className="text-gray-600 mt-1">
              Filter products by status and review pending submissions.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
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
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-6 text-center font-semibold">
            {error}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center text-gray-500 py-12">
            No products found for this filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Image</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Vendor</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-16 h-16 object-cover rounded"
                        />
                      ) : (
                        <div className="w-16 h-16 bg-gray-200 rounded flex items-center justify-center text-gray-400">
                          No Image
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-2 font-semibold text-gray-700">{product.name}</td>
                    <td className="px-4 py-2 text-gray-700">{product.category?.name || "-"}</td>
                    <td className="px-4 py-2 text-gray-700">{product.vendor_name || product.vendor || "-"}</td>
                    <td className="px-4 py-2 text-gray-700">£{product.price}</td>
                    <td className="px-4 py-2">
                      <span className={`px-3 py-1 rounded-full border text-xs font-semibold ${getStatusStyles(product.status)}`}>
                        {formatStatus(product.status)}
                      </span>
                    </td>
                    <td className="px-4 py-2 flex items-center gap-2">
                      {product.status === "pending" && (
                        <button
                          className="px-4 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
                          onClick={() => router.push(`/dashboard/shop_admin/products/review?id=${product.id}`)}
                        >
                          Review
                        </button>
                      )}

                      <button
                        className={`px-3 py-1 rounded text-sm font-semibold border ${
                          product.status === "rejected"
                            ? "bg-gray-100 text-gray-500 border-gray-200"
                            : "bg-red-600 text-white border-red-700 hover:bg-red-700"
                        }`}
                        onClick={() => handleRemove(product.id)}
                        disabled={isProcessing(product.id) || product.status === "rejected"}
                      >
                        {isProcessing(product.id) ? "Removing..." : product.status === "rejected" ? "Removed" : "Remove"}
                      </button>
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