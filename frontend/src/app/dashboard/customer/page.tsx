"use client";

import { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import { useSession } from "next-auth/react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

interface DashboardMetrics {
  total_co2_saved: number;
  eco_purchases: number;
  average_eco_score: number;
  co2_savings_over_time: { month: string; total_co2_saved: number }[];
  recent_purchases: {
    id: number;
    created_at: string;
    total_cost: number;
    items: { name: string; price: number; quantity: number }[];
  }[];
}

function formatCO2(value: number) {
  if (value >= 1) return `${value.toFixed(2)} kg`;
  return `${(value * 1000).toFixed(0)} g`;
}

function StatCard({
  title,
  value,
  helper,
  icon,
}: {
  title: string;
  value: string;
  helper: string;
  icon: string;
}) {
  return (
    <div className="bg-white border border-green-200 rounded-lg shadow p-6 hover:shadow-lg transition">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
          <p className="text-sm text-gray-500 mt-2">{helper}</p>
        </div>

        <div className="h-12 w-12 rounded-lg bg-green-50 border border-green-100 flex items-center justify-center text-2xl">
          {icon}
        </div>
      </div>
    </div>
  );
}

export default function CustomerDashboard() {
  const { data: session, status } = useSession();

  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardMetrics = async () => {
    if (status !== "authenticated" || !session?.accessToken) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/dashboard/`, {
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
          "Content-Type": "application/json",
        },
      });

      if (!res.ok) {
        throw new Error("Failed to fetch dashboard metrics.");
      }

      const data = await res.json();
      setMetrics(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to load dashboard metrics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === "authenticated") {
      fetchDashboardMetrics();
    }

    if (status === "unauthenticated") {
      setLoading(false);
      setError("You must be logged in to view your dashboard.");
    }
  }, [status, session]);

  if (status === "loading" || loading) {
    return (
      <div className="space-y-8">
        <div className="bg-gradient-to-r from-green-600 to-green-500 rounded-lg p-8 text-white shadow-lg">
          <h1 className="text-4xl font-bold mb-2">Customer Dashboard</h1>
          <p className="text-green-100">Loading your sustainability summary...</p>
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

  if (error || !metrics) {
    return (
      <div className="space-y-8">
        <div className="bg-gradient-to-r from-green-600 to-green-500 rounded-lg p-8 text-white shadow-lg">
          <h1 className="text-4xl font-bold mb-2">Customer Dashboard</h1>
          <p className="text-green-100">Your eco-shopping overview.</p>
        </div>

        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-6 text-center">
          {error || "No dashboard data available."}
        </div>
      </div>
    );
  }

  const username = session?.user?.name || session?.user?.username || "Customer";

  const barChartData = {
    labels: metrics.co2_savings_over_time.map((entry) => entry.month),
    datasets: [
      {
        label: "CO₂ Savings (kg)",
        data: metrics.co2_savings_over_time.map((entry) => entry.total_co2_saved),
        backgroundColor: "rgba(22, 163, 74, 0.65)",
        borderColor: "rgba(22, 163, 74, 1)",
        borderWidth: 1,
        borderRadius: 8,
      },
    ],
  };

  const barChartOptions = {
    responsive: true,
    plugins: {
      legend: { display: true },
      title: { display: false },
    },
    scales: {
      x: {
        grid: { display: false },
        title: { display: true, text: "Month" },
      },
      y: {
        beginAtZero: true,
        title: { display: true, text: "CO₂ Savings (kg)" },
      },
    },
  };

  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-r from-green-600 to-green-500 rounded-lg p-8 text-white shadow-lg">
        <h1 className="text-4xl font-bold mb-2">Welcome, {username}! 👋</h1>
        <p className="text-green-100">
          Track your purchases, EcoScore, and CO₂ savings.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            {metrics.eco_purchases} eco purchases
          </div>

          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            {formatCO2(metrics.total_co2_saved)} CO₂ saved
          </div>

          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            EcoScore {metrics.average_eco_score.toFixed(1)}/100
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Total CO₂ Saved"
          value={formatCO2(metrics.total_co2_saved)}
          helper="Estimated savings from eco purchases"
          icon="🌍"
        />

        <StatCard
          title="Eco Purchases"
          value={String(metrics.eco_purchases)}
          helper="Orders containing sustainable products"
          icon="🛒"
        />

        <StatCard
          title="Average EcoScore"
          value={`${metrics.average_eco_score.toFixed(1)}/100`}
          helper="Average score across purchased items"
          icon="⭐"
        />
      </div>

      <div className="bg-white border border-green-200 rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              CO₂ Savings Over Time
            </h2>
            <p className="text-gray-600 mt-1">
              Monthly view of your estimated sustainability impact.
            </p>
          </div>

          <button
            onClick={fetchDashboardMetrics}
            className="px-5 py-2.5 rounded-lg text-green-700 bg-green-50 border border-green-200 font-semibold hover:bg-green-100 transition"
          >
            Refresh
          </button>
        </div>

        {metrics.co2_savings_over_time.length === 0 ? (
          <div className="bg-gray-50 border border-dashed border-gray-300 rounded-lg p-10 text-center">
            <div className="text-5xl mb-4">📊</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              No CO₂ savings yet
            </h3>
            <p className="text-gray-600">
              Your savings chart will update after you make eco purchases.
            </p>
          </div>
        ) : (
          <Bar data={barChartData} options={barChartOptions} />
        )}
      </div>

      <div className="bg-white border border-green-200 rounded-lg shadow p-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Recent Purchases</h2>
          <p className="text-gray-600 mt-1">
            Your latest orders and purchased items.
          </p>
        </div>

        {metrics.recent_purchases.length === 0 ? (
          <div className="bg-gray-50 border border-dashed border-gray-300 rounded-lg p-10 text-center">
            <div className="text-5xl mb-4">🛍️</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              No purchases yet
            </h3>
            <p className="text-gray-600">
              Orders you place will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border border-gray-200 rounded-lg overflow-hidden">
              <thead>
                <tr className="bg-gray-100 text-left text-gray-700">
                  <th className="px-4 py-3 border-b">Order</th>
                  <th className="px-4 py-3 border-b">Date</th>
                  <th className="px-4 py-3 border-b">Items</th>
                  <th className="px-4 py-3 border-b">Total</th>
                </tr>
              </thead>

              <tbody>
                {metrics.recent_purchases.map((order) => (
                  <tr key={order.id} className="bg-white hover:bg-gray-50 transition">
                    <td className="px-4 py-3 border-b text-gray-900 font-semibold">
                      #{order.id}
                    </td>

                    <td className="px-4 py-3 border-b text-gray-600">
                      {new Date(order.created_at).toLocaleDateString()} at{" "}
                      {new Date(order.created_at).toLocaleTimeString()}
                    </td>

                    <td className="px-4 py-3 border-b text-gray-600">
                      <div className="space-y-1">
                        {order.items.map((item, index) => (
                          <p key={index} className="text-sm">
                            {item.name} x {item.quantity}
                          </p>
                        ))}
                      </div>
                    </td>

                    <td className="px-4 py-3 border-b text-gray-900 font-bold">
                      £{Number(order.total_cost).toFixed(2)}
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
