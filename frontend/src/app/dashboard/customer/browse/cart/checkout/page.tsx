"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

interface CartItem {
  product: {
    id: number;
    name: string;
    price: number;
    image?: string | null;
  };
  quantity: number;
}

const inputClass =
  "w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500";

export default function CheckoutPage() {
  const { data: session, status } = useSession();
  const token = session?.accessToken;
  const router = useRouter();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [address, setAddress] = useState({
    fullName: "",
    street: "",
    city: "",
    region: "",
    postCode: "",
    country: "",
  });

  const [deliveryOption, setDeliveryOption] = useState("standard");
  const [deliveryCost, setDeliveryCost] = useState(5.0);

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
      setError("You must be logged in to checkout.");
    }
  }, [status, token]);

  const itemsTotal = cart.reduce(
    (total, item) => total + Number(item.product.price) * item.quantity,
    0
  );

  const orderTotal = itemsTotal + deliveryCost;

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handlePlaceOrder = async () => {
    if (
      !address.fullName ||
      !address.street ||
      !address.city ||
      !address.region ||
      !address.postCode ||
      !address.country
    ) {
      alert("Please fill in all the address fields.");
      return;
    }

    if (cart.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    setPlacingOrder(true);

    const orderDetails = {
      address,
      deliveryOption,
      cart,
      totalCost: orderTotal,
    };

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/orders/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(orderDetails),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(data?.error || "Failed to create order.");
      }

      localStorage.removeItem("cart");
      router.push("/dashboard/customer/orders");
    } catch (error) {
      console.error("Error placing order:", error);
      alert("Failed to place order. Please try again.");
    } finally {
      setPlacingOrder(false);
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="space-y-8">
        <div className="bg-gradient-to-r from-green-600 to-green-500 rounded-lg p-8 text-white shadow-lg">
          <h1 className="text-4xl font-bold mb-2">Checkout</h1>
          <p className="text-green-100">Loading your checkout...</p>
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
        <h1 className="text-4xl font-bold mb-2">Checkout</h1>
        <p className="text-green-100">
          Review your order and provide shipping details.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            {totalItems} items
          </div>

          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            Delivery: £{deliveryCost.toFixed(2)}
          </div>

          <div className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
            Total: £{orderTotal.toFixed(2)}
          </div>
        </div>
      </div>

      {error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-6 text-center">
          {error}
        </div>
      ) : cart.length === 0 ? (
        <div className="bg-white border border-green-200 rounded-lg shadow p-10 text-center">
          <div className="text-5xl mb-4">🛒</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Your cart is empty
          </h2>
          <p className="text-gray-600 mb-5">
            Add products before checking out.
          </p>
          <button
            onClick={() => router.push("/dashboard/customer/browse")}
            className="px-5 py-2.5 rounded-lg bg-green-600 text-white font-semibold hover:bg-green-700 transition"
          >
            Browse Products
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-green-200 rounded-lg shadow p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-1">
                Shipping Address
              </h2>
              <p className="text-gray-600 mb-6">
                Enter where your order should be delivered.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Full Name"
                  value={address.fullName}
                  onChange={(e) =>
                    setAddress({ ...address, fullName: e.target.value })
                  }
                  className={inputClass}
                />

                <input
                  type="text"
                  placeholder="Street Address"
                  value={address.street}
                  onChange={(e) =>
                    setAddress({ ...address, street: e.target.value })
                  }
                  className={inputClass}
                />

                <input
                  type="text"
                  placeholder="City"
                  value={address.city}
                  onChange={(e) =>
                    setAddress({ ...address, city: e.target.value })
                  }
                  className={inputClass}
                />

                <input
                  type="text"
                  placeholder="Region"
                  value={address.region}
                  onChange={(e) =>
                    setAddress({ ...address, region: e.target.value })
                  }
                  className={inputClass}
                />

                <input
                  type="text"
                  placeholder="Post Code"
                  value={address.postCode}
                  onChange={(e) =>
                    setAddress({ ...address, postCode: e.target.value })
                  }
                  className={inputClass}
                />

                <input
                  type="text"
                  placeholder="Country"
                  value={address.country}
                  onChange={(e) =>
                    setAddress({ ...address, country: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div className="bg-white border border-green-200 rounded-lg shadow p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-1">
                Delivery Options
              </h2>
              <p className="text-gray-600 mb-6">
                Choose how quickly you want your order delivered.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label
                  className={`rounded-lg border p-4 cursor-pointer transition ${
                    deliveryOption === "standard"
                      ? "border-green-500 bg-green-50"
                      : "border-gray-200 bg-white hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="delivery"
                    value="standard"
                    checked={deliveryOption === "standard"}
                    onChange={() => {
                      setDeliveryOption("standard");
                      setDeliveryCost(5.0);
                    }}
                    className="mr-2 accent-green-600"
                  />
                  <span className="font-bold text-gray-900">Standard Delivery</span>
                  <p className="text-sm text-gray-600 mt-2">
                    Reliable delivery for £5.00.
                  </p>
                </label>

                <label
                  className={`rounded-lg border p-4 cursor-pointer transition ${
                    deliveryOption === "express"
                      ? "border-green-500 bg-green-50"
                      : "border-gray-200 bg-white hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="delivery"
                    value="express"
                    checked={deliveryOption === "express"}
                    onChange={() => {
                      setDeliveryOption("express");
                      setDeliveryCost(15.0);
                    }}
                    className="mr-2 accent-green-600"
                  />
                  <span className="font-bold text-gray-900">Express Delivery</span>
                  <p className="text-sm text-gray-600 mt-2">
                    Faster delivery for £15.00.
                  </p>
                </label>
              </div>
            </div>
          </div>

          <div className="bg-white border border-green-200 rounded-lg shadow p-6 h-fit">
            <h2 className="text-2xl font-bold text-gray-900 mb-1">
              Order Summary
            </h2>
            <p className="text-gray-600 mb-6">
              Confirm your items and final total.
            </p>

            <div className="space-y-4">
              {cart.map((item) => (
                <div
                  key={item.product.id}
                  className="flex gap-3 border-b border-gray-200 pb-4"
                >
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

                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">
                      {item.product.name}
                    </p>
                    <p className="text-sm text-gray-600">
                      £{Number(item.product.price).toFixed(2)} x {item.quantity}
                    </p>
                  </div>

                  <p className="font-bold text-gray-900">
                    £{(Number(item.product.price) * item.quantity).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-3">
              <div className="flex justify-between text-gray-600">
                <span>Items Total</span>
                <span>£{itemsTotal.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-gray-600">
                <span>Delivery</span>
                <span>£{deliveryCost.toFixed(2)}</span>
              </div>

              <div className="flex justify-between border-t border-gray-200 pt-4 text-lg font-bold text-gray-900">
                <span>Order Total</span>
                <span className="text-green-700">£{orderTotal.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={placingOrder}
              className={`mt-6 w-full rounded-lg py-3 font-semibold text-white transition ${
                placingOrder
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-green-600 hover:bg-green-700"
              }`}
            >
              {placingOrder ? "Placing Order..." : "Place Order"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
