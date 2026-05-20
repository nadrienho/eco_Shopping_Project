"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

const ORDER_ITEM_STATUSES = [
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

interface VendorOrderItem {
  id: number;
  order_id: number;
  name: string;
  price: string | number;
  quantity: number;
  status: string;
  image?: string | null;
}

function getStatusStyles(status: string) {
  switch (status) {
    case "delivered":
      return "bg-green-100 text-green-700 border-green-200";
    case "shipped":
      return "bg-blue-100 text-blue-700 border-blue-200";
    case "processing":
      return "bg-yellow-100 text-yellow-700 border-yellow-200";
    case "cancelled":
      return "bg-red-100 text-red-700 border-red-200";
    case "pending":
      return "bg-gray-100 text-gray-700 border-gray-200";
    default:
      return "bg-gray-100 text-gray-700 border-gray-200";
  }
}

function getStatusDot(status: string) {
  switch (status) {
    case "delivered":
      return "bg-green-500";
    case "shipped":
      return "bg-blue-500";
    case "processing":
      return "bg-yellow-400";
    case "cancelled":
      return "bg-red-500";
    case "pending":
      return "bg-gray-400";
    default:
      return "bg-gray-400";
  }
}

function formatStatus(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export default function VendorOrderItemsPage() {
  const { data: session, status } = useSession();
  const token = session?.accessToken;

  const [items, setItems] = useState<VendorOrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingItemId, setUpdatingItemId] = useState<number | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    if (!token) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/vendor/order-items/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!res.ok) {
        const text = await res.text();
        console.error("Raw response:", text);
        throw new Error(`Server error: ${res.status}`);
      }

      const data = await res.json();
      const normalizedData = Array.isArray(data) ? data : data.results || [];

      setItems(normalizedData);
    } catch (err) {
      console.error("Network error:", err);
      setError("Could not load order items. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === "authenticated" && token) {
      fetchItems();
    }

    if (status === "unauthenticated") {
      setLoading(false);
      setError("You must be logged in to view order items.");
    }
  }, [status, token]);

  async function updateStatus(itemId: number, newStatus: string) {
    if (!token) {
      setStatusMessage("Session expired. Please log in again.");
      return;
    }

    setUpdatingItemId(itemId);
    setStatusMessage(null);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/vendor/order-items/${itemId}/status/`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        console.error("Failed to update status:", data);
        throw new Error(data?.error || "Failed to update order status.");
      }

      setItems((prev) =>
        prev.map((item) =>
          item.id === itemId ? { ...item, status: newStatus } : item
        )
      );

      setStatusMessage("Order status updated successfully.");
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (err) {
      console.error("Status update error:", err);
      setStatusMessage("Could not update order status.");
      setTimeout(() => setStatusMessage(null), 3000);
    } finally {
      setUpdatingItemId(null);
    }
  }

  const totalSales = items.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  const deliveredCount = items.filter(
    (item) => item.status === "delivered"
  ).length;

  const activeCount = items.filter(
    (item) => item.status !== "cancelled"
  ).length;

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="bg-gradient-to-r from-green-600 to-green-500 rounded-lg p-8 text-white shadow-lg">
          <h1 className="text-4xl font-bold mb-2">Order Management</h1>
          <p className="text-green-100">Loading vendor order items...</p>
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
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-green-500 rounded-lg p-8 text-white shadow-lg">
        <h1 className="text-4xl font-bold mb-2">Order Management</h1>
        <p className="text-green-100">
          View and manage order items for your products.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            Total sales: £{totalSales.toFixed(2)}
          </div>

          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            {items.length} order items
          </div>

          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            {deliveredCount} delivered
          </div>

          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            {activeCount} active
          </div>
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-white border border-green-200 rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Customer Order Items
            </h2>
            <p className="text-gray-600 mt-1">
              Update fulfilment statuses as orders move through your workflow.
            </p>
          </div>

          <button
            onClick={fetchItems}
            className="px-5 py-2.5 rounded-lg text-green-700 bg-green-50 border border-green-200 font-semibold hover:bg-green-100 transition"
          >
            Refresh
          </button>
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
        ) : items.length === 0 ? (
          <div className="bg-gray-50 border border-dashed border-gray-300 rounded-lg p-10 text-center">
            <div className="text-5xl mb-4">📋</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              No order items yet
            </h3>
            <p className="text-gray-600">
              Customer orders for your products will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border border-gray-200 rounded-lg overflow-hidden">
              <thead>
                <tr className="bg-gray-100 text-left text-gray-700">
                  <th className="px-4 py-3 border-b">Order ID</th>
                  <th className="px-4 py-3 border-b">Product</th>
                  <th className="px-4 py-3 border-b">Quantity</th>
                  <th className="px-4 py-3 border-b">Price</th>
                  <th className="px-4 py-3 border-b">Line Total</th>
                  <th className="px-4 py-3 border-b">Status</th>
                  <th className="px-4 py-3 border-b">Update</th>
                </tr>
              </thead>

              <tbody>
                {items.map((item) => {
                  const lineTotal = Number(item.price) * item.quantity;
                  const isCancelled = item.status === "cancelled";
                  const isUpdating = updatingItemId === item.id;

                  return (
                    <tr
                      key={item.id}
                      className="bg-white hover:bg-gray-50 transition"
                    >
                      <td className="px-4 py-3 border-b text-gray-700 font-medium">
                        #{item.order_id || "N/A"}
                      </td>

                      <td className="px-4 py-3 border-b">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden flex items-center justify-center flex-shrink-0">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="text-2xl">🌿</span>
                            )}
                          </div>

                          <div>
                            <p className="font-semibold text-gray-900">
                              {item.name || "Unknown product"}
                            </p>
                            <p className="text-xs text-gray-500">
                              Item ID: {item.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3 border-b text-gray-700">
                        {item.quantity}
                      </td>

                      <td className="px-4 py-3 border-b text-gray-700">
                        £{Number(item.price).toFixed(2)}
                      </td>

                      <td className="px-4 py-3 border-b font-semibold text-gray-900">
                        £{lineTotal.toFixed(2)}
                      </td>

                      <td className="px-4 py-3 border-b">
                        <span
                          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold capitalize ${getStatusStyles(
                            item.status
                          )}`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${getStatusDot(
                              item.status
                            )}`}
                          />
                          {formatStatus(item.status || "pending")}
                        </span>
                      </td>

                      <td className="px-4 py-3 border-b">
                        <select
                          value={item.status}
                          onChange={(e) =>
                            updateStatus(item.id, e.target.value)
                          }
                          disabled={isCancelled || isUpdating}
                          className="w-full min-w-[150px] rounded-lg border border-gray-300 px-3 py-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                        >
                          {ORDER_ITEM_STATUSES.map((orderStatus) => (
                            <option key={orderStatus} value={orderStatus}>
                              {formatStatus(orderStatus)}
                            </option>
                          ))}
                        </select>

                        {isUpdating && (
                          <p className="text-xs text-gray-500 mt-1">
                            Updating...
                          </p>
                        )}

                        {isCancelled && (
                          <p className="text-xs text-red-500 mt-1">
                            Cancelled orders cannot be changed.
                          </p>
                        )}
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
