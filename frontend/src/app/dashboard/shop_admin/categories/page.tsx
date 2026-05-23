"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

interface Category {
  id: number;
  name: string;
}

export default function ManageCategoriesPage() {
  const { data: session, status } = useSession();
  const token = session?.accessToken;

  const [categories, setCategories] = useState<Category[]>([]);
  const [newCategory, setNewCategory] = useState("");
  const [editId, setEditId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<number | "new" | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const API = process.env.NEXT_PUBLIC_API_URL;

  const fetchCategories = async () => {
    setLoading(true);
    setMessage(null);

    try {
      const res = await fetch(`${API}/api/categories/`);

      if (!res.ok) {
        throw new Error("Failed to fetch categories.");
      }

      const data = await res.json();
      const normalizedData = Array.isArray(data) ? data : data.results || [];

      setCategories(normalizedData);
    } catch (error) {
      console.error("Error fetching categories:", error);
      setMessage("Could not load categories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [API]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newCategory.trim()) return;

    setSavingId("new");
    setMessage(null);

    try {
      const res = await fetch(`${API}/api/categories/manage/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: newCategory }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(data?.error || "Failed to create category.");
      }

      setCategories((prev) => [...prev, data]);
      setNewCategory("");
      setMessage("Category created successfully.");
    } catch (error: any) {
      console.error("Create category error:", error);
      setMessage(error.message || "Could not create category.");
    } finally {
      setSavingId(null);
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleEdit = (category: Category) => {
    setEditId(category.id);
    setEditName(category.name);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!editId || !editName.trim()) return;

    setSavingId(editId);
    setMessage(null);

    try {
      const res = await fetch(`${API}/api/categories/manage/${editId}/`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: editName }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(data?.error || "Failed to update category.");
      }

      setCategories((prev) =>
        prev.map((category) =>
          category.id === editId ? { ...category, name: editName } : category
        )
      );

      setEditId(null);
      setEditName("");
      setMessage("Category updated successfully.");
    } catch (error: any) {
      console.error("Update category error:", error);
      setMessage(error.message || "Could not update category.");
    } finally {
      setSavingId(null);
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleDelete = async (id: number) => {
    const confirmed = window.confirm("Delete this category?");
    if (!confirmed) return;

    setSavingId(id);
    setMessage(null);

    try {
      const res = await fetch(`${API}/api/categories/manage/${id}/`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error("Failed to delete category.");
      }

      setCategories((prev) => prev.filter((category) => category.id !== id));
      setMessage("Category deleted successfully.");
    } catch (error: any) {
      console.error("Delete category error:", error);
      setMessage(error.message || "Could not delete category.");
    } finally {
      setSavingId(null);
      setTimeout(() => setMessage(null), 3000);
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="space-y-8">
        <div className="bg-gradient-to-r from-green-600 to-green-500 rounded-lg p-8 text-white shadow-lg">
          <h1 className="text-4xl font-bold mb-2">Manage Categories</h1>
          <p className="text-green-100">Loading categories...</p>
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

  const isAdmin = session?.user?.role === "shop_admin";

  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-r from-green-600 to-green-500 rounded-lg p-8 text-white shadow-lg">
        <h1 className="text-4xl font-bold mb-2">Manage Categories</h1>
        <p className="text-green-100">
          Create, update, and remove product categories.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            {categories.length} categories
          </div>

          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            Admin only
          </div>
        </div>
      </div>

      <div className="bg-white border border-green-200 rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Category List
            </h2>
            <p className="text-gray-600 mt-1">
              Keep product browsing organized with clear categories.
            </p>
          </div>

          <button
            onClick={fetchCategories}
            className="px-5 py-2.5 rounded-lg text-green-700 bg-green-50 border border-green-200 font-semibold hover:bg-green-100 transition"
          >
            Refresh
          </button>
        </div>

        {message && (
          <div
            className={`mb-6 rounded-lg border p-4 text-sm font-semibold ${
              message.includes("successfully")
                ? "bg-green-50 border-green-200 text-green-700"
                : "bg-red-50 border-red-200 text-red-700"
            }`}
          >
            {message}
          </div>
        )}

        {!isAdmin && (
          <div className="mb-6 bg-yellow-50 border border-yellow-200 text-yellow-700 rounded-lg p-4 font-semibold">
            You must be logged in as a shop admin to change categories.
          </div>
        )}

        <form
          onSubmit={handleCreate}
          className="mb-6 rounded-lg border border-green-200 bg-green-50 p-4"
        >
          <h3 className="font-bold text-green-800 mb-3">Add new category</h3>

          <div className="flex flex-col md:flex-row gap-3">
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="New category name"
              className="flex-1 rounded-lg border border-gray-300 px-3 py-2.5 text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500"
              required
              disabled={!isAdmin || savingId === "new"}
            />

            <button
              type="submit"
              className={`px-5 py-2.5 rounded-lg text-white font-semibold transition ${
                !isAdmin || savingId === "new"
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-green-600 hover:bg-green-700"
              }`}
              disabled={!isAdmin || savingId === "new"}
            >
              {savingId === "new" ? "Adding..." : "Add Category"}
            </button>
          </div>
        </form>

        {categories.length === 0 ? (
          <div className="bg-gray-50 border border-dashed border-gray-300 rounded-lg p-10 text-center">
            <div className="text-5xl mb-4">📂</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              No categories yet
            </h3>
            <p className="text-gray-600">
              Categories you create will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border border-gray-200 rounded-lg overflow-hidden">
              <thead>
                <tr className="bg-gray-100 text-left text-gray-700">
                  <th className="px-4 py-3 border-b">ID</th>
                  <th className="px-4 py-3 border-b">Category</th>
                  <th className="px-4 py-3 border-b">Actions</th>
                </tr>
              </thead>

              <tbody>
                {categories.map((category) => {
                  const isEditing = editId === category.id;
                  const isSaving = savingId === category.id;

                  return (
                    <tr
                      key={category.id}
                      className="bg-white hover:bg-gray-50 transition"
                    >
                      <td className="px-4 py-3 border-b text-gray-600">
                        #{category.id}
                      </td>

                      <td className="px-4 py-3 border-b">
                        {isEditing ? (
                          <form onSubmit={handleUpdate} className="flex gap-2">
                            <input
                              type="text"
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                              required
                            />

                            <button
                              type="submit"
                              className="px-4 py-2 rounded-lg bg-green-600 text-white font-semibold hover:bg-green-700"
                              disabled={isSaving}
                            >
                              {isSaving ? "Saving..." : "Save"}
                            </button>

                            <button
                              type="button"
                              onClick={() => setEditId(null)}
                              className="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 border border-gray-200 font-semibold hover:bg-gray-200"
                            >
                              Cancel
                            </button>
                          </form>
                        ) : (
                          <p className="font-semibold text-gray-900">
                            {category.name}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-3 border-b">
                        {!isEditing && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEdit(category)}
                              disabled={!isAdmin}
                              className="px-4 py-2 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 font-semibold hover:bg-blue-100 disabled:bg-gray-100 disabled:text-gray-400"
                            >
                              Edit
                            </button>

                            <button
                              onClick={() => handleDelete(category.id)}
                              disabled={!isAdmin || isSaving}
                              className="px-4 py-2 rounded-lg bg-red-50 text-red-700 border border-red-200 font-semibold hover:bg-red-100 disabled:bg-gray-100 disabled:text-gray-400"
                            >
                              {isSaving ? "Deleting..." : "Delete"}
                            </button>
                          </div>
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
