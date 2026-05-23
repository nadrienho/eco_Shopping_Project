"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect } from "react";

function StatCard({
  icon,
  label,
  value,
  helper,
}: {
  icon: string;
  label: string;
  value: string | number;
  helper: string;
}) {
  return (
    <div className="bg-white border border-green-200 rounded-lg shadow p-6 hover:shadow-lg transition">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-gray-600 text-sm font-medium">{label}</p>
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

function ActionCard({
  href,
  icon,
  title,
  description,
  action,
}: {
  href: string;
  icon: string;
  title: string;
  description: string;
  action: string;
}) {
  return (
    <Link href={href} className="block">
      <div className="bg-white border border-green-200 rounded-lg shadow p-6 hover:shadow-lg hover:-translate-y-0.5 transition cursor-pointer">
        <div className="h-12 w-12 rounded-lg bg-green-50 border border-green-100 flex items-center justify-center text-2xl mb-4">
          {icon}
        </div>

        <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
        <p className="text-gray-600 text-sm mb-4">{description}</p>

        <span className="text-green-700 font-semibold text-sm">
          {action} →
        </span>
      </div>
    </Link>
  );
}

export default function ShopAdminDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated" && session?.user?.role !== "shop_admin") {
      router.push("/login");
    }
  }, [status, session, router]);

  if (status === "loading") {
    return (
      <div className="space-y-8">
        <div className="bg-gradient-to-r from-green-600 to-green-500 rounded-lg p-8 text-white shadow-lg">
          <h1 className="text-4xl font-bold mb-2">Shop Admin Dashboard</h1>
          <p className="text-green-100">Loading admin workspace...</p>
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

  const username = session?.user?.username || session?.user?.name || "Admin";

  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-r from-green-600 to-green-500 rounded-lg p-8 text-white shadow-lg">
        <h1 className="text-4xl font-bold mb-2">Welcome, {username}! 👋</h1>
        <p className="text-green-100">
          Manage vendors, customers, products, categories, and featured listings.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            Shop Admin
          </div>

          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            Product approvals
          </div>

          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            Platform management
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          icon="👥"
          label="Users"
          value="Manage"
          helper="Review customers and vendors"
        />

        <StatCard
          icon="📦"
          label="Products"
          value="Review"
          helper="Approve or reject product submissions"
        />

        <StatCard
          icon="⭐"
          label="Featured"
          value="Select"
          helper="Choose products for the homepage"
        />
      </div>

      <div className="bg-white border border-green-200 rounded-lg shadow p-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Admin Actions</h2>
          <p className="text-gray-600 mt-1">
            Quick access to common shop administration tasks.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <ActionCard
            href="/dashboard/shop_admin/products"
            icon="📦"
            title="Product Management"
            description="Review product submissions and manage product approval status."
            action="Manage products"
          />

          <ActionCard
            href="/dashboard/shop_admin/featured-products"
            icon="⭐"
            title="Featured Products"
            description="Choose up to three products to show on the homepage."
            action="Choose featured"
          />

          <ActionCard
            href="/dashboard/shop_admin/customers"
            icon="👥"
            title="Manage Customers"
            description="View customers and block or restore accounts."
            action="View customers"
          />

          <ActionCard
            href="/dashboard/shop_admin/vendors"
            icon="🛍️"
            title="Manage Vendors"
            description="View vendors and control their account status."
            action="View vendors"
          />

          <ActionCard
            href="/dashboard/shop_admin/categories"
            icon="📂"
            title="Manage Categories"
            description="Create, edit, and delete product categories."
            action="Edit categories"
          />
        </div>
      </div>
    </div>
  );
}
