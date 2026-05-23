"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";

interface OrderItem {
  name: string;
  price: number;
  quantity: number;
}

interface Order {
  id: number;
  created_at: string;
  total_cost: number;
  status: string;
  items: OrderItem[];
}

function getStatusStyles(status: string): string {
  switch (status?.toLowerCase()) {
    case "pending":
      return "bg-yellow-100 text-yellow-700 border-yellow-200";
    case "processing":
      return "bg-yellow-100 text-yellow-700 border-yellow-200";
    case "shipped":
      return "bg-blue-100 text-blue-700 border-blue-200";
    case "delivered":
      return "bg-green-100 text-green-700 border-green-200";
    case "cancelled":
      return "bg-red-100 text-red-700 border-red-200";
    default:
      return "bg-gray-100 text-gray-700 border-gray-200";
  }
}

function formatStatus(status: string) {
  if (!status) return "Unknown";
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export default function OrdersPage() {
  const { data: session, status } = useSession();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = async () => {
    if (status !== "authenticated" || !session?.accessToken) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/orders/view/`, {
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
          "Content-Type": "application/json",
        },
      });

      if (res.status === 401) {
        throw new Error("Your session has expired. Please log in again.");
      }

      if (!res.ok) {
        throw new Error("Failed to fetch orders.");
      }

      const data = await res.json();
      const normalizedData = Array.isArray(data) ? data : data.results || [];

      setOrders(normalizedData);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to load orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === "authenticated") {
      fetchOrders();
    }

    if (status === "unauthenticated") {
      setLoading(false);
      setError("Please log in to view your order history.");
    }
  }, [status, session]);

  const totalSpent = orders.reduce(
    (sum, order) => sum + Number(order.total_cost || 0),
    0
  );

  const totalItems = orders.reduce(
    (sum, order) =>
      sum +
      order.items.reduce((itemSum, item) => itemSum + Number(item.quantity || 0), 0),
    0
  );

  if (status === "loading" || loading) {
    return (
      <div className="space-y-8">
        <div className="bg-gradient-to-r from-green-600 to-green-500 rounded-lg p-8 text-white shadow-lg">
          <h1 className="text-4xl font-bold mb-2">My Orders</h1>
          <p className="text-green-100">Loading your order history...</p>
        </div>

        <div className="bg-white border border-green-200 rounded-lg shadow p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/3" />
            <div className="h-16 bg-gray-200 rounded" />
            <div className="h-16 bg-gray-200 rounded" />
            <div className="h-16 bg-gray-200 rounded" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-r from-green-600 to-green-500 rounded-lg p-8 text-white shadow-lg">
        <h1 className="text-4xl font-bold mb-2">My Orders</h1>
        <p className="text-green-100">
          View previous purchases and leave product reviews.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            {orders.length} orders
          </div>

          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            {totalItems} items purchased
          </div>

          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            £{totalSpent.toFixed(2)} spent
          </div>
        </div>
      </div>

      <div className="bg-white border border-green-200 rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Order History</h2>
            <p className="text-gray-600 mt-1">
              Click an order to view details and review purchased products.
            </p>
          </div>

          <button
            onClick={fetchOrders}
            className="px-5 py-2.5 rounded-lg text-green-700 bg-green-50 border border-green-200 font-semibold hover:bg-green-100 transition"
          >
            Refresh
          </button>
        </div>

        {error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-6 text-center font-semibold">
            {error}
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-gray-50 border border-dashed border-gray-300 rounded-lg p-10 text-center">
            <div className="text-5xl mb-4">📦</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              No orders yet
            </h3>
            <p className="text-gray-600">
              Orders you place will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const orderItemCount = order.items.reduce(
                (sum, item) => sum + Number(item.quantity || 0),
                0
              );

              return (
                <Link
                  key={order.id}
                  href={`/dashboard/customer/orders/${order.id}`}
                  className="block"
                >
                  <div className="rounded-lg border border-gray-200 bg-white hover:bg-gray-50 hover:shadow-md transition overflow-hidden">
                    <div className="px-5 py-4 border-b border-gray-200 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">
                          Order #{order.id}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {new Date(order.created_at).toLocaleDateString()} at{" "}
                          {new Date(order.created_at).toLocaleTimeString()}
                        </p>
                      </div>

                      <span
                        className={`inline-flex w-fit rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyles(
                          order.status
                        )}`}
                      >
                        {formatStatus(order.status)}
                      </span>
                    </div>

                    <div className="p-5 space-y-3">
                      {order.items.slice(0, 3).map((item, index) => (
                        <div
                          key={index}
                          className="flex justify-between items-center text-sm"
                        >
                          <div>
                            <p className="font-medium text-gray-900">{item.name}</p>
                            <p className="text-gray-500">Qty: {item.quantity}</p>
                          </div>

                          <p className="font-semibold text-gray-900">
                            £{(Number(item.price) * Number(item.quantity)).toFixed(2)}
                          </p>
                        </div>
                      ))}

                      {order.items.length > 3 && (
                        <p className="text-sm text-gray-500">
                          + {order.items.length - 3} more item(s)
                        </p>
                      )}
                    </div>

                    <div className="bg-green-50 px-5 py-4 flex justify-between items-center border-t border-green-100">
                      <p className="text-gray-700 font-medium text-sm">
                        {orderItemCount} item(s)
                      </p>

                      <p className="text-xl font-bold text-green-700">
                        £{Number(order.total_cost).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
