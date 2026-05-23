"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

interface CartItem {
  product: {
    id: number;
    name: string;
    price: number;
    image?: string | null;
  };
  quantity: number;
}

export default function CartPage() {
  const { data: session, status } = useSession();
  const token = session?.accessToken;
  const router = useRouter();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingProductId, setUpdatingProductId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchCart = async () => {
    if (!token) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/cart/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!res.ok) {
        throw new Error("Failed to fetch cart.");
      }

      const data = await res.json();
      setCart(data.cart || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load cart.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === "authenticated" && token) {
      fetchCart();
    }

    if (status === "unauthenticated") {
      setLoading(false);
      setError("You must be logged in to view your cart.");
    }
  }, [status, token]);

  const updateQuantity = async (productId: number, newQuantity: number) => {
    if (newQuantity < 1) return;

    setUpdatingProductId(productId);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/cart/update/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          product_id: productId,
          quantity: newQuantity,
        }),
      });

      const errorData = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(errorData?.error || "Failed to update cart item quantity.");
      }

      setCart((prevCart) =>
        prevCart.map((item) =>
          item.product.id === productId ? { ...item, quantity: newQuantity } : item
        )
      );
    } catch (error) {
      console.error("Error updating cart item quantity:", error);
      alert("Failed to update cart item quantity.");
    } finally {
      setUpdatingProductId(null);
    }
  };

  const clearCart = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/cart/clear/`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error("Failed to clear cart.");
      }

      localStorage.removeItem("cart");
      setCart([]);
    } catch (error) {
      console.error("Error clearing cart:", error);
      alert("Failed to clear the cart. Please try again.");
    }
  };

  const totalBalance = cart.reduce(
    (total, item) => total + Number(item.product.price) * item.quantity,
    0
  );

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (status === "loading" || loading) {
    return (
      <div className="space-y-8">
        <div className="bg-gradient-to-r from-green-600 to-green-500 rounded-lg p-8 text-white shadow-lg">
          <h1 className="text-4xl font-bold mb-2">My Cart</h1>
          <p className="text-green-100">Loading your cart...</p>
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
        <h1 className="text-4xl font-bold mb-2">My Cart</h1>
        <p className="text-green-100">
          Review your items before heading to checkout.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            {cart.length} products
          </div>

          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            {totalItems} total items
          </div>

          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            £{totalBalance.toFixed(2)} subtotal
          </div>
        </div>
      </div>

      <div className="bg-white border border-green-200 rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Cart Items</h2>
            <p className="text-gray-600 mt-1">
              Update quantities or clear your basket.
            </p>
          </div>

          <button
            onClick={fetchCart}
            className="px-5 py-2.5 rounded-lg text-green-700 bg-green-50 border border-green-200 font-semibold hover:bg-green-100 transition"
          >
            Refresh
          </button>
        </div>

        {error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-6 text-center">
            {error}
          </div>
        ) : cart.length === 0 ? (
          <div className="bg-gray-50 border border-dashed border-gray-300 rounded-lg p-10 text-center">
            <div className="text-5xl mb-4">🛒</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              Your cart is empty
            </h3>
            <p className="text-gray-600 mb-5">
              Add some eco-friendly products to your cart.
            </p>

            <button
              onClick={() => router.push("/dashboard/customer/browse")}
              className="px-5 py-2.5 rounded-lg bg-green-600 text-white font-semibold hover:bg-green-700 transition"
            >
              Browse Products
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full border border-gray-200 rounded-lg overflow-hidden">
                <thead>
                  <tr className="bg-gray-100 text-left text-gray-700">
                    <th className="px-4 py-3 border-b">Product</th>
                    <th className="px-4 py-3 border-b">Unit Price</th>
                    <th className="px-4 py-3 border-b">Quantity</th>
                    <th className="px-4 py-3 border-b">Line Total</th>
                  </tr>
                </thead>

                <tbody>
                  {cart.map((item) => {
                    const isUpdating = updatingProductId === item.product.id;
                    const lineTotal = Number(item.product.price) * item.quantity;

                    return (
                      <tr
                        key={item.product.id}
                        className="bg-white hover:bg-gray-50 transition"
                      >
                        <td className="px-4 py-3 border-b">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden flex items-center justify-center flex-shrink-0">
                              {item.product.image ? (
                                <img
                                  src={item.product.image}
                                  alt={item.product.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <span className="text-2xl">🌿</span>
                              )}
                            </div>

                            <div>
                              <p className="font-semibold text-gray-900">
                                {item.product.name}
                              </p>
                              <p className="text-xs text-gray-500">
                                Product ID: {item.product.id}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3 border-b text-gray-700">
                          £{Number(item.product.price).toFixed(2)}
                        </td>

                        <td className="px-4 py-3 border-b">
                          <div className="inline-flex items-center rounded-lg border border-gray-300 overflow-hidden">
                            <button
                              onClick={() =>
                                updateQuantity(item.product.id, item.quantity - 1)
                              }
                              disabled={item.quantity <= 1 || isUpdating}
                              className="px-3 py-2 bg-gray-50 text-gray-700 hover:bg-gray-100 disabled:bg-gray-100 disabled:text-gray-400"
                            >
                              -
                            </button>

                            <span className="px-4 py-2 text-gray-900 font-bold min-w-[48px] text-center">
                              {item.quantity}
                            </span>

                            <button
                              onClick={() =>
                                updateQuantity(item.product.id, item.quantity + 1)
                              }
                              disabled={isUpdating}
                              className="px-3 py-2 bg-gray-50 text-gray-700 hover:bg-gray-100 disabled:bg-gray-100 disabled:text-gray-400"
                            >
                              +
                            </button>
                          </div>

                          {isUpdating && (
                            <p className="text-xs text-gray-500 mt-1">Updating...</p>
                          )}
                        </td>

                        <td className="px-4 py-3 border-b font-bold text-gray-900">
                          £{lineTotal.toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mt-6 rounded-lg border border-green-200 bg-green-50 p-5">
              <div className="flex justify-between items-center">
                <p className="text-gray-700 font-semibold">Subtotal</p>
                <p className="text-2xl font-bold text-green-700">
                  £{totalBalance.toFixed(2)}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col md:flex-row gap-3 md:justify-end">
              <button
                onClick={clearCart}
                className="px-5 py-2.5 rounded-lg bg-red-50 text-red-700 border border-red-200 font-semibold hover:bg-red-100 transition"
              >
                Clear Cart
              </button>

              <button
                onClick={() => router.push("/dashboard/customer/browse/cart/checkout")}
                className="px-5 py-2.5 rounded-lg bg-green-600 text-white font-semibold hover:bg-green-700 transition"
              >
                Proceed to Checkout
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
