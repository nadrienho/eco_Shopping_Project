"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

interface Product {
  id: number;
  name: string;
  description?: string | null;
  price: string | number;
  image?: string | null;
  eco_score?: number;
  average_rating?: number;
  review_count?: number;
  co2_saved?: number;
  eco_score_explanation?: string | null;
}

function FeaturedProductCard({
  product,
  href,
}: {
  product: Product;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group relative overflow-hidden rounded-2xl bg-white border border-green-100 shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
    >
      <div className="relative h-56 bg-green-50 overflow-hidden">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover group-hover:scale-110 transition duration-500"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-green-100 to-emerald-50">
            <span className="text-6xl">🌿</span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent opacity-80" />

        <span className="absolute top-4 left-4 rounded-full bg-white/90 backdrop-blur px-3 py-1 text-xs font-bold text-green-700 shadow">
          Featured
        </span>

        <span className="absolute top-4 right-4 rounded-full bg-green-600 text-white px-3 py-1 text-xs font-bold shadow">
          Eco Score{" "}
          {typeof product.eco_score === "number"
            ? product.eco_score.toFixed(0)
            : "N/A"}
        </span>
      </div>

      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-900 group-hover:text-green-700 transition line-clamp-1">
          {product.name}
        </h3>

        <p className="mt-2 text-sm text-gray-600 line-clamp-2">
          {product.description ||
            "Sustainable and environmentally conscious product."}
        </p>

        <div className="mt-5 flex items-center justify-between">
          <span className="text-2xl font-extrabold text-green-700">
            £{Number(product.price).toFixed(2)}
          </span>

          <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700 border border-green-100">
            ⭐{" "}
            {typeof product.average_rating === "number"
              ? product.average_rating.toFixed(1)
              : "0.0"}{" "}
            ({product.review_count || 0})
          </span>
        </div>

        <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
          <span>
            CO₂ saved:{" "}
            <strong className="text-gray-700">
              {typeof product.co2_saved === "number"
                ? `${product.co2_saved.toFixed(2)} kg`
                : "N/A"}
            </strong>
          </span>

          <span className="text-green-700 font-semibold group-hover:translate-x-1 transition">
            View →
          </span>
        </div>
      </div>
    </Link>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: string;
  title: string;
  description: string;
}) {
  return (
    <div className="group rounded-2xl bg-white/90 backdrop-blur border border-green-100 p-6 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 border border-green-100 text-3xl group-hover:scale-110 transition">
        {icon}
      </div>

      <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>

      <p className="text-gray-600 leading-6">{description}</p>
    </div>
  );
}

export default function HomePage() {
  const { data: session } = useSession();

  const [featured, setFeatured] = useState<Product[]>([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const [featuredError, setFeaturedError] = useState<string | null>(null);

  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      setLoadingFeatured(true);
      setFeaturedError(null);

      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/products/featured/`,
          {
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        if (!res.ok) {
          throw new Error("Failed to load featured products.");
        }

        const data = await res.json();
        const normalizedData = Array.isArray(data) ? data : data.results || [];

        setFeatured(normalizedData);
      } catch (error) {
        console.error("Featured products error:", error);
        setFeaturedError("Could not load featured products right now.");
      } finally {
        setLoadingFeatured(false);
      }
    };

    fetchFeaturedProducts();
  }, []);

  const dashboardHref = session?.user?.role
    ? `/dashboard/${session.user.role}`
    : "/dashboard/customer";

  const browseHref = session ? "/dashboard/customer/browse" : "/login";

  const productDetailsHref = (productId: number) =>
    session
      ? `/dashboard/customer/browse/productDetails/${productId}`
      : "/login";

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-green-50 to-white">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-white/20 bg-white/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-11 h-11 bg-gradient-to-br from-green-600 to-emerald-500 rounded-2xl flex items-center justify-center shadow-md overflow-hidden">
              <img
                src="/logo.jpeg"
                alt="Eco-Shop Logo"
                className="w-9 h-9 object-contain"
              />
            </div>

            <span className="text-2xl font-extrabold text-green-700 tracking-tight">
              Eco-Shop
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            <Link
              href="#features"
              className="text-gray-700 hover:text-green-700 font-medium transition"
            >
              Features
            </Link>

            <Link
              href="#products"
              className="text-gray-700 hover:text-green-700 font-medium transition"
            >
              Featured
            </Link>

            <Link
              href="#impact"
              className="text-gray-700 hover:text-green-700 font-medium transition"
            >
              Impact
            </Link>

            <Link
              href="#about"
              className="text-gray-700 hover:text-green-700 font-medium transition"
            >
              About
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            {session ? (
              <Link
                href={dashboardHref}
                className="px-5 py-2.5 bg-green-600 text-white rounded-xl hover:bg-green-700 transition font-semibold shadow-sm"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden sm:inline-flex px-4 py-2.5 text-gray-700 border border-gray-300 rounded-xl hover:bg-gray-50 transition font-semibold"
                >
                  Login
                </Link>

                <Link
                  href="/register"
                  className="px-5 py-2.5 bg-green-600 text-white rounded-xl hover:bg-green-700 transition font-semibold shadow-sm"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        {/* Background image */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('/forest-bg.jpeg')",
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-br from-black/75 via-green-950/60 to-black/70" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/20 backdrop-blur px-4 py-2 text-sm font-semibold text-green-50 mb-6">
                <span className="h-2 w-2 rounded-full bg-green-300 animate-pulse" />
                Transparent sustainability data for every purchase
              </div>

              <h1 className="text-5xl md:text-7xl font-extrabold text-white leading-tight mb-6">
                Shop greener.
                <span className="block text-green-300">
                  Trust the impact.
                </span>
              </h1>

              <p className="text-lg md:text-xl text-green-50/90 leading-8 max-w-2xl mb-8">
                Discover eco-friendly products with verified sustainability
                metrics, CO₂ savings, EcoScores, and customer reviews that help
                you make better choices.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href={session ? browseHref : "/browse"}
                  className="px-8 py-4 bg-green-500 text-white rounded-2xl hover:bg-green-600 transition font-bold text-lg shadow-lg shadow-green-900/20 text-center"
                >
                  {session ? "Browse Products" : "Start Shopping Sustainably"}
                </Link>

                <Link
                  href="#products"
                  className="px-8 py-4 bg-white/10 border border-white/30 backdrop-blur text-white rounded-2xl hover:bg-white/20 transition font-bold text-lg text-center"
                >
                  View Featured Picks
                </Link>
              </div>
            </div>

            {/* Interactive hero panel */}
            <div className="rounded-3xl bg-white/15 border border-white/20 backdrop-blur-xl p-6 shadow-2xl">
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-white/90 p-5 hover:-translate-y-1 transition">
                  <p className="text-3xl mb-3">🌍</p>
                  <p className="text-sm text-gray-500 font-medium">
                    CO₂ Impact
                  </p>
                  <p className="text-2xl font-extrabold text-green-700">
                    Visible
                  </p>
                </div>

                <div className="rounded-2xl bg-white/90 p-5 hover:-translate-y-1 transition">
                  <p className="text-3xl mb-3">⭐</p>
                  <p className="text-sm text-gray-500 font-medium">
                    EcoScore
                  </p>
                  <p className="text-2xl font-extrabold text-green-700">
                    0-100
                  </p>
                </div>

                <div className="rounded-2xl bg-white/90 p-5 hover:-translate-y-1 transition">
                  <p className="text-3xl mb-3">✅</p>
                  <p className="text-sm text-gray-500 font-medium">
                    Approval
                  </p>
                  <p className="text-2xl font-extrabold text-green-700">
                    Verified
                  </p>
                </div>

                <div className="rounded-2xl bg-white/90 p-5 hover:-translate-y-1 transition">
                  <p className="text-3xl mb-3">♻️</p>
                  <p className="text-sm text-gray-500 font-medium">
                    Products
                  </p>
                  <p className="text-2xl font-extrabold text-green-700">
                    Eco-first
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-2xl bg-green-500 text-white p-5">
                <p className="text-sm text-green-50 font-medium">
                  Featured products loaded
                </p>
                <p className="text-4xl font-extrabold mt-1">
                  {loadingFeatured ? "..." : featured.length}
                </p>
                <p className="text-sm text-green-50 mt-2">
                  Selected by the shop admin for sustainable shopping.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature cards */}
      <section id="features" className="relative -mt-10 z-10 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-6">
            <FeatureCard
              icon="🌍"
              title="CO₂ Transparency"
              description="Compare products using carbon impact and estimated CO₂ savings instead of vague green claims."
            />

            <FeatureCard
              icon="✅"
              title="Admin Verified"
              description="Shop admin review helps reduce misleading sustainability claims before products go live."
            />

            <FeatureCard
              icon="⭐"
              title="Customer Reviews"
              description="Real star ratings and reviews help shoppers understand product quality and long-term value."
            />
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section id="products" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-12">
            <div>
              <p className="text-green-600 font-bold mb-2">Shop admin picks</p>
              <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900">
                Featured Products
              </h2>
              <p className="text-gray-600 mt-4 max-w-2xl text-lg">
                Explore selected products with clearer sustainability signals,
                EcoScores, CO₂ savings, and customer feedback.
              </p>
            </div>

            <Link
              href={browseHref}
              className="inline-flex justify-center px-6 py-3 rounded-xl bg-green-600 text-white font-bold hover:bg-green-700 transition shadow"
            >
              View All Products
            </Link>
          </div>

          {loadingFeatured ? (
            <div className="grid md:grid-cols-3 gap-6">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="p-6 bg-white rounded-2xl border border-gray-200 shadow animate-pulse"
                >
                  <div className="w-full h-56 bg-gray-200 rounded-xl mb-4" />
                  <div className="h-5 bg-gray-200 rounded w-2/3 mb-3" />
                  <div className="h-4 bg-gray-200 rounded w-full mb-2" />
                  <div className="h-4 bg-gray-200 rounded w-4/5 mb-4" />
                  <div className="flex justify-between items-center">
                    <div className="h-6 bg-gray-200 rounded w-20" />
                    <div className="h-6 bg-gray-200 rounded-full w-28" />
                  </div>
                </div>
              ))}
            </div>
          ) : featuredError ? (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-8 text-center font-semibold">
              {featuredError}
            </div>
          ) : featured.length === 0 ? (
            <div className="bg-green-50 border border-green-100 rounded-2xl p-12 text-center">
              <div className="text-6xl mb-4">🌿</div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                No featured products yet
              </h3>
              <p className="text-gray-600">
                Featured products selected by the shop admin will appear here.
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6">
              {featured.map((product) => (
                <FeaturedProductCard
                  key={product.id}
                  product={product}
                  href={productDetailsHref(product.id)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Impact section */}
      <section
        id="impact"
        className="relative py-20 overflow-hidden bg-gradient-to-br from-green-900 via-green-800 to-emerald-700 text-white"
      >
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top_left,_white,_transparent_35%)]" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <p className="font-bold text-green-200 mb-3">
                Why Eco-Shop matters
              </p>

              <h2 className="text-4xl md:text-5xl font-extrabold mb-6">
                Make sustainability easier to compare.
              </h2>

              <p className="text-green-50/90 text-lg leading-8">
                Eco-Shop brings environmental metrics into the shopping journey
                so customers can choose products with more confidence and vendors
                can show measurable sustainability improvements.
              </p>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="rounded-2xl bg-white/10 border border-white/20 backdrop-blur p-6">
                <p className="text-4xl font-extrabold">CO₂</p>
                <p className="text-green-100 mt-2">
                  Carbon savings displayed clearly
                </p>
              </div>

              <div className="rounded-2xl bg-white/10 border border-white/20 backdrop-blur p-6">
                <p className="text-4xl font-extrabold">100</p>
                <p className="text-green-100 mt-2">
                  EcoScore scale for quick comparison
                </p>
              </div>

              <div className="rounded-2xl bg-white/10 border border-white/20 backdrop-blur p-6">
                <p className="text-4xl font-extrabold">5★</p>
                <p className="text-green-100 mt-2">
                  Product reviews from customers
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="py-20 bg-gradient-to-b from-white to-green-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-green-600 font-bold mb-3">About Eco-Shop</p>

          <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6">
            Sustainable shopping should be transparent.
          </h2>

          <p className="text-lg text-gray-600 leading-8">
            Eco-Shop helps customers make more informed choices by combining
            product information, environmental calculations, verified listings,
            and real reviews in one place.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
            <Link
              href={session ? browseHref : "/register"}
              className="px-8 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition font-bold"
            >
              {session ? "Browse Products" : "Create Account"}
            </Link>

            <Link
              href="#products"
              className="px-8 py-3 border border-green-600 text-green-700 rounded-xl hover:bg-green-50 transition font-bold"
            >
              Explore Featured
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-950 text-white py-12 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-green-600 to-emerald-500 rounded-xl flex items-center justify-center">
                  <span className="text-white text-xl font-bold">♻️</span>
                </div>
                <h4 className="font-bold text-xl">Eco-Shop</h4>
              </div>

              <p className="text-gray-400">
                Sustainable shopping made simple and transparent.
              </p>
            </div>

            <div>
              <h4 className="font-bold mb-4">Product</h4>
              <ul className="text-gray-400 space-y-2">
                <li>
                  <Link href="#features" className="hover:text-green-400">
                    Features
                  </Link>
                </li>
                <li>
                  <Link href="#products" className="hover:text-green-400">
                    Featured Products
                  </Link>
                </li>
                <li>
                  <Link href={browseHref} className="hover:text-green-400">
                    Browse
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-4">Company</h4>
              <ul className="text-gray-400 space-y-2">
                <li>
                  <Link href="#about" className="hover:text-green-400">
                    About
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-green-400">
                    Join Eco-Shop
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-4">Account</h4>
              <ul className="text-gray-400 space-y-2">
                {session ? (
                  <li>
                    <Link href={dashboardHref} className="hover:text-green-400">
                      Dashboard
                    </Link>
                  </li>
                ) : (
                  <>
                    <li>
                      <Link href="/login" className="hover:text-green-400">
                        Login
                      </Link>
                    </li>
                    <li>
                      <Link href="/register" className="hover:text-green-400">
                        Sign Up
                      </Link>
                    </li>
                  </>
                )}
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
            <p>&copy; 2026 Eco-Shop. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
