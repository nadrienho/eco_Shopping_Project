"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";

interface OrderItem {
  id: number;
  product?: number;
  name: string;
  description: string;
  price: number;
  quantity: number;
  image?: string | null;
}

interface Order {
  id: number;
  items: OrderItem[];
}

interface ReviewFormState {
  rating: number;
  comment: string;
  open: boolean;
}

export default function OrderDetailsPage() {
  const { orderId } = useParams();
  const { data: session, status } = useSession();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviewForms, setReviewForms] = useState<Record<number, ReviewFormState>>({});
  const [message, setMessage] = useState<string | null>(null);

  const fetchOrder = async () => {
    if (!session?.accessToken) return;

    setLoading(true);
    setMessage(null);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/orders/view/${orderId}/`,
        {
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!res.ok) {
        throw new Error("Failed to load order details.");
      }

      const data = await res.json();
      setOrder(data);
    } catch (error: any) {
      console.error(error);
      setMessage(error.message || "Could not load order details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === "authenticated") {
      fetchOrder();
    }

    if (status === "unauthenticated") {
      setLoading(false);
      setMessage("Please log in to view this order.");
    }
  }, [status, session, orderId]);

  useEffect(() => {
    if (order) {
      console.log(order);
    }
  }, [order]);

  const toggleReviewForm = (itemId: number) => {
    setReviewForms((prev) => ({
      ...prev,
      [itemId]: {
        rating: prev[itemId]?.rating || 5,
        comment: prev[itemId]?.comment || "",
        open: !prev[itemId]?.open,
      },
    }));
  };

  const setRating = (itemId: number, rating: number) => {
    setReviewForms((prev) => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        rating,
      },
    }));
  };

  const setComment = (itemId: number, comment: string) => {
    setReviewForms((prev) => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        comment,
      },
    }));
  };

  const submitReview = async (item: OrderItem) => {
    const form = reviewForms[item.id];

    if (!form || !form.rating || !form.comment.trim()) {
      alert("Please select a rating and write a review.");
      return;
    }

    if (!item.product) {
      alert("Product ID is missing for this item.");
      return;
    }

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/reviews/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.accessToken}`,
        },
        body: JSON.stringify({
          product: item.product,
          order: order?.id,
          rating: form.rating,
          comment: form.comment,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        console.error(data);
        alert(
          data.non_field_errors?.[0] ||
            data.product?.[0] ||
            data.order?.[0] ||
            data.rating?.[0] ||
            data.comment?.[0] ||
            "Failed to submit review."
        );
        return;
      }

      setMessage("Review submitted successfully.");
      setTimeout(() => setMessage(null), 3000);

      setReviewForms((prev) => ({
        ...prev,
        [item.id]: {
          rating: 5,
          comment: "",
          open: false,
        },
      }));
    } catch (err) {
      console.error(err);
      alert("Error submitting review.");
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="space-y-8">
        <div className="bg-gradient-to-r from-green-600 to-green-500 rounded-lg p-8 text-white shadow-lg">
          <h1 className="text-4xl font-bold mb-2">Order Details</h1>
          <p className="text-green-100">Loading order information...</p>
        </div>

        <div className="bg-white border border-green-200 rounded-lg shadow p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/3" />
            <div className="h-20 bg-gray-200 rounded" />
            <div className="h-20 bg-gray-200 rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="space-y-8">
        <div className="bg-gradient-to-r from-green-600 to-green-500 rounded-lg p-8 text-white shadow-lg">
          <h1 className="text-4xl font-bold mb-2">Order Details</h1>
          <p className="text-green-100">Review purchased products.</p>
        </div>

        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-6 text-center font-semibold">
          {message || "Order not found."}
        </div>
      </div>
    );
  }

  const totalItems = order.items.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0
  );

  const orderTotal = order.items.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-r from-green-600 to-green-500 rounded-lg p-8 text-white shadow-lg">
        <h1 className="text-4xl font-bold mb-2">Order #{order.id} Details</h1>
        <p className="text-green-100">
          View purchased products and leave reviews.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            {order.items.length} product lines
          </div>

          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            {totalItems} total items
          </div>

          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            £{orderTotal.toFixed(2)} estimated total
          </div>
        </div>
      </div>

      <div className="bg-white border border-green-200 rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Purchased Items
            </h2>
            <p className="text-gray-600 mt-1">
              Leave a 5-star rating and review for products you purchased.
            </p>
          </div>

          <button
            onClick={fetchOrder}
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

        {Array.isArray(order.items) && order.items.length > 0 ? (
          <div className="space-y-5">
            {order.items.map((item) => {
              const form = reviewForms[item.id];

              return (
                <div
                  key={item.id}
                  className="rounded-lg border border-gray-200 bg-white overflow-hidden"
                >
                  <div className="p-5 flex flex-col md:flex-row md:items-center gap-4">
                    <div className="w-24 h-24 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="object-cover w-full h-full"
                        />
                      ) : (
                        <span className="text-4xl">🌿</span>
                      )}
                    </div>

                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-gray-900">
                        {item.name}
                      </h3>
                      <p className="text-gray-600 text-sm line-clamp-2">
                        {item.description}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-2">
                        <span className="inline-flex rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
                          Qty: {item.quantity}
                        </span>

                        <span className="inline-flex rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                          £{Number(item.price).toFixed(2)} each
                        </span>

                        <span className="inline-flex rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                          Line total: £
                          {(Number(item.price) * Number(item.quantity)).toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <button
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-semibold text-sm"
                      onClick={() => toggleReviewForm(item.id)}
                    >
                      {form?.open ? "Close Review" : "Leave Review"}
                    </button>
                  </div>

                  {form?.open && (
                    <div className="border-t border-green-200 bg-green-50 p-5">
                      <p className="font-semibold text-gray-800 mb-2">
                        Your rating
                      </p>

                      <div className="flex gap-1 mb-4">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRating(item.id, star)}
                            className={`text-3xl transition ${
                              star <= form.rating
                                ? "text-yellow-400"
                                : "text-gray-300"
                            }`}
                          >
                            ★
                          </button>
                        ))}
                      </div>

                      <label className="block font-semibold text-gray-800 mb-2">
                        Your review
                      </label>

                      <textarea
                        value={form.comment}
                        onChange={(e) => setComment(item.id, e.target.value)}
                        className="w-full border border-gray-300 rounded-lg p-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-500"
                        rows={4}
                        placeholder="Share your thoughts about this product..."
                      />

                      <div className="flex flex-col md:flex-row gap-3 mt-4">
                        <button
                          onClick={() => submitReview(item)}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold"
                        >
                          Submit Review
                        </button>

                        <button
                          onClick={() => toggleReviewForm(item.id)}
                          className="px-4 py-2 bg-white text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-50 font-semibold"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-gray-50 border border-dashed border-gray-300 rounded-lg p-10 text-center">
            <div className="text-5xl mb-4">📦</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              No items found
            </h3>
            <p className="text-gray-600">
              This order does not contain any items.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
