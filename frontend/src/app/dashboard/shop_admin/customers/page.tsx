"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

interface Customer {
  id: number;
  username: string;
  email: string;
  is_active: boolean;
}

function getAccountStatusStyles(isActive: boolean) {
  return isActive
    ? "bg-green-100 text-green-700 border-green-200"
    : "bg-red-100 text-red-700 border-red-200";
}

export default function ManageCustomers() {
  const { data: session, status } = useSession();
  const token = session?.accessToken;

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [totalCustomers, setTotalCustomers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [updatingUserId, setUpdatingUserId] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const API = process.env.NEXT_PUBLIC_API_URL;

  const fetchCustomers = async () => {
    if (session?.user?.role !== "shop_admin" || !token) return;

    setLoading(true);
    setMessage(null);

    try {
      const res = await fetch(`${API}/api/customers/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!res.ok) {
        throw new Error("Failed to fetch customers.");
      }

      const data = await res.json();
      setCustomers(data.customers || []);
      setTotalCustomers(data.total_customers || data.customers?.length || 0);
    } catch (error) {
      console.error("Error fetching customers:", error);
      setMessage("Could not load customers.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === "authenticated") {
      fetchCustomers();
    }

    if (status === "unauthenticated") {
      setLoading(false);
      setMessage("You must be logged in as a shop admin.");
    }
  }, [status, session, token, API]);

  const toggleCustomerStatus = async (userId: number) => {
    setUpdatingUserId(userId);
    setMessage(null);

    try {
      const res = await fetch(`${API}/api/customers/${userId}/block_restore/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(data?.error || "Failed to update customer status.");
      }

      setCustomers((prev) =>
        prev.map((customer) =>
          customer.id === userId
            ? { ...customer, is_active: !customer.is_active }
            : customer
        )
      );

      setMessage(data?.message || "Customer status updated successfully.");
      setTimeout(() => setMessage(null), 3000);
    } catch (error: any) {
      console.error("Error updating customer status:", error);
      setMessage(error.message || "Could not update customer status.");
      setTimeout(() => setMessage(null), 3000);
    } finally {
      setUpdatingUserId(null);
    }
  };

  const activeCustomers = customers.filter((customer) => customer.is_active).length;
  const blockedCustomers = customers.filter((customer) => !customer.is_active).length;

  if (status === "loading" || loading) {
    return (
      <div className="space-y-8">
        <div className="bg-gradient-to-r from-green-600 to-green-500 rounded-lg p-8 text-white shadow-lg">
          <h1 className="text-4xl font-bold mb-2">Manage Customers</h1>
          <p className="text-green-100">Loading customer accounts...</p>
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
        <h1 className="text-4xl font-bold mb-2">Manage Customers</h1>
        <p className="text-green-100">
          View customer accounts and control account access.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            {totalCustomers} total customers
          </div>

          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            {activeCustomers} active
          </div>

          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            {blockedCustomers} blocked
          </div>
        </div>
      </div>

      <div className="bg-white border border-green-200 rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Customer Accounts
            </h2>
            <p className="text-gray-600 mt-1">
              Block or restore customer access when needed.
            </p>
          </div>

          <button
            onClick={fetchCustomers}
            className="px-5 py-2.5 rounded-lg text-green-700 bg-green-50 border border-green-200 font-semibold hover:bg-green-100 transition"
          >
            Refresh
          </button>
        </div>

        {message && (
          <div
            className={`mb-6 rounded-lg border p-4 text-sm font-semibold ${
              message.includes("successfully") || message.includes("updated")
                ? "bg-green-50 border-green-200 text-green-700"
                : "bg-red-50 border-red-200 text-red-700"
            }`}
          >
            {message}
          </div>
        )}

        {customers.length === 0 ? (
          <div className="bg-gray-50 border border-dashed border-gray-300 rounded-lg p-10 text-center">
            <div className="text-5xl mb-4">👥</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              No customers found
            </h3>
            <p className="text-gray-600">
              Registered customer accounts will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border border-gray-200 rounded-lg overflow-hidden">
              <thead>
                <tr className="bg-gray-100 text-left text-gray-700">
                  <th className="px-4 py-3 border-b">Customer</th>
                  <th className="px-4 py-3 border-b">Email</th>
                  <th className="px-4 py-3 border-b">Status</th>
                  <th className="px-4 py-3 border-b">Actions</th>
                </tr>
              </thead>

              <tbody>
                {customers.map((customer) => {
                  const isUpdating = updatingUserId === customer.id;

                  return (
                    <tr
                      key={customer.id}
                      className="bg-white hover:bg-gray-50 transition"
                    >
                      <td className="px-4 py-3 border-b">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-bold">
                            {customer.username?.charAt(0).toUpperCase() || "C"}
                          </div>

                          <div>
                            <p className="font-semibold text-gray-900">
                              {customer.username}
                            </p>
                            <p className="text-xs text-gray-500">
                              User ID: {customer.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3 border-b text-gray-700">
                        {customer.email}
                      </td>

                      <td className="px-4 py-3 border-b">
                        <span
                          className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${getAccountStatusStyles(
                            customer.is_active
                          )}`}
                        >
                          {customer.is_active ? "Active" : "Blocked"}
                        </span>
                      </td>

                      <td className="px-4 py-3 border-b">
                        <button
                          onClick={() => toggleCustomerStatus(customer.id)}
                          disabled={isUpdating}
                          className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                            isUpdating
                              ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                              : customer.is_active
                              ? "bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                              : "bg-green-600 text-white hover:bg-green-700"
                          }`}
                        >
                          {isUpdating
                            ? "Updating..."
                            : customer.is_active
                            ? "Block"
                            : "Restore"}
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
