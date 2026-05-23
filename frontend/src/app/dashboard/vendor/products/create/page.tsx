"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

interface Category {
  id: number;
  name: string;
}

const MATERIAL_OPTIONS = [
  { value: "recycled_polyester", label: "Recycled Polyester" },
  { value: "virgin_polyester", label: "Virgin Polyester" },
  { value: "organic_cotton", label: "Organic Cotton" },
  { value: "conventional_cotton", label: "Conventional Cotton" },
  { value: "linen", label: "Linen" },
  { value: "hemp", label: "Hemp" },
  { value: "wool", label: "Wool" },
  { value: "nylon", label: "Nylon" },
  { value: "silk", label: "Silk" },
  { value: "recycled_cardboard", label: "Recycled Cardboard" },
  { value: "virgin_paper", label: "Virgin Paper" },
  { value: "recycled_plastic_pet", label: "Recycled Plastic PET" },
  { value: "virgin_plastic_pet", label: "Virgin Plastic PET" },
  { value: "bioplastic_pla", label: "Bioplastic PLA" },
  { value: "glass", label: "Glass" },
  { value: "aluminum_recycled", label: "Recycled Aluminum" },
  { value: "aluminum_virgin", label: "Virgin Aluminum" },
  { value: "copper", label: "Copper" },
  { value: "steel", label: "Steel" },
  { value: "lithium_ion_battery", label: "Lithium Ion Battery" },
  { value: "bamboo", label: "Bamboo" },
  { value: "cork", label: "Cork" },
  { value: "hardwood_timber", label: "Hardwood Timber" },
  { value: "concrete", label: "Concrete" },
];

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="block text-sm font-semibold text-gray-700 mb-2">
      {children}
    </label>
  );
}

const inputClass =
  "w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 disabled:bg-gray-100";

export default function CreateProduct() {
  const { data: session } = useSession();
  const token = session?.accessToken;

  const [categories, setCategories] = useState<Category[]>([]);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    category: "",
    materialType: "",
    transportMode: "",
    energyUsage: "",
    longevity: "",
    weight: "",
  });

  const [image, setImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/categories/`);

        if (!res.ok) {
          throw new Error("Failed to fetch categories.");
        }

        const data = await res.json();
        const normalizedData = Array.isArray(data) ? data : data.results || [];

        setCategories(normalizedData);
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };

    fetchCategories();
  }, [API_BASE_URL]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;

    const file = e.target.files[0];

    setImage(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");

    if (!token) {
      setMessage("Session expired. Please log in again.");
      return;
    }

    setSubmitting(true);

    try {
      const data = new FormData();

      data.append("name", formData.name);
      data.append("description", formData.description);
      data.append("price", formData.price);
      data.append("stock", formData.stock);
      data.append("category", formData.category);
      data.append("material_type", formData.materialType);
      data.append("transport_mode", formData.transportMode);
      data.append("energy_usage", formData.energyUsage);
      data.append("longevity", formData.longevity);
      data.append("weight", formData.weight);
      data.append("status", "pending");

      if (image) {
        data.append("image", image);
      }

      const res = await fetch(`${API_BASE_URL}/api/products/create/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: data,
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.error || "Failed to create product.");
      }

      setMessage("Product successfully submitted for approval.");
      setFormData({
        name: "",
        description: "",
        price: "",
        stock: "",
        category: "",
        materialType: "",
        transportMode: "",
        energyUsage: "",
        longevity: "",
        weight: "",
      });
      setImage(null);
      setPreviewUrl(null);
    } catch (error: any) {
      console.error(error);
      setMessage(error.message || "Failed to create product.");
    } finally {
      setSubmitting(false);
    }
  };

  const messageIsSuccess = message.toLowerCase().includes("successfully");

  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-r from-green-600 to-green-500 rounded-lg p-8 text-white shadow-lg">
        <h1 className="text-4xl font-bold mb-2">Add New Eco-Product</h1>
        <p className="text-green-100">
          Submit a sustainable product for shop admin review.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            Status: Pending approval
          </div>

          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            CO₂ metrics calculated automatically
          </div>
        </div>
      </div>

      <div className="bg-white border border-green-200 rounded-lg shadow p-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Product Details</h2>
          <p className="text-gray-600 mt-1">
            Add product information, sustainability inputs, and a product image.
          </p>
        </div>

        {message && (
          <div
            className={`mb-6 rounded-lg border p-4 text-sm font-semibold ${
              messageIsSuccess
                ? "bg-green-50 border-green-200 text-green-700"
                : "bg-red-50 border-red-200 text-red-700"
            }`}
          >
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          <section>
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              Basic Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <FieldLabel>Product Name</FieldLabel>
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="e.g. Reusable bamboo water bottle"
                  required
                />
              </div>

              <div className="md:col-span-2">
                <FieldLabel>Description</FieldLabel>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  className={`${inputClass} min-h-28 resize-none`}
                  placeholder="Describe the product and what makes it sustainable..."
                  required
                />
              </div>

              <div>
                <FieldLabel>Price (£)</FieldLabel>
                <input
                  type="number"
                  step="0.01"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <FieldLabel>Stock</FieldLabel>
                <input
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <FieldLabel>Category</FieldLabel>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className={inputClass}
                  required
                >
                  <option value="">Select category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <FieldLabel>Product Image</FieldLabel>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className={inputClass}
                  required
                />
              </div>
            </div>

            {previewUrl && (
              <div className="mt-5 rounded-lg border border-green-200 bg-green-50 p-4">
                <p className="font-bold text-green-800 mb-3">Image preview</p>
                <img
                  src={previewUrl}
                  alt="Product preview"
                  className="rounded-lg border border-green-200 w-40 h-40 object-cover bg-white"
                />
              </div>
            )}
          </section>

          <section>
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              Sustainability Inputs
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <FieldLabel>Material Type</FieldLabel>
                <select
                  name="materialType"
                  value={formData.materialType}
                  onChange={handleChange}
                  className={inputClass}
                  required
                >
                  <option value="">Select material</option>
                  {MATERIAL_OPTIONS.map((material) => (
                    <option key={material.value} value={material.value}>
                      {material.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <FieldLabel>Transport Mode</FieldLabel>
                <select
                  name="transportMode"
                  value={formData.transportMode}
                  onChange={handleChange}
                  className={inputClass}
                  required
                >
                  <option value="">Select transport mode</option>
                  <option value="sea">Sea</option>
                  <option value="truck">Truck</option>
                  <option value="air">Air</option>
                </select>
              </div>

              <div>
                <FieldLabel>Energy Usage (kWh)</FieldLabel>
                <input
                  type="number"
                  name="energyUsage"
                  step="0.1"
                  value={formData.energyUsage}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <FieldLabel>Longevity (Years)</FieldLabel>
                <input
                  type="number"
                  name="longevity"
                  value={formData.longevity}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <FieldLabel>Product Weight (kg)</FieldLabel>
                <input
                  type="number"
                  step="0.01"
                  name="weight"
                  value={formData.weight}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>
            </div>
          </section>

          <div className="flex flex-col md:flex-row gap-3 md:justify-end border-t border-gray-200 pt-6">
            <button
              type="submit"
              disabled={submitting}
              className={`px-6 py-3 rounded-lg text-white font-semibold transition ${
                submitting
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-green-600 hover:bg-green-700"
              }`}
            >
              {submitting ? "Submitting..." : "Submit Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
