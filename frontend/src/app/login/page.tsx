// frontend/src/app/login/page.tsx
"use client";

import { Suspense, useEffect, useState } from "react";
import { signIn, useSession, getSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  Leaf,
  Lock,
  User,
  ArrowRight,
  Loader2,
  Home,
} from "lucide-react";

function LoginContent() {
  const [mounted, setMounted] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (status === "authenticated" && session?.user?.role) {
      const roleRedirects: Record<string, string> = {
        customer: "/dashboard/customer",
        vendor: "/dashboard/vendor",
        shop_admin: "/dashboard/shop_admin",
      };

      router.replace(
        roleRedirects[session.user.role] ?? "/dashboard/customer"
      );
    }
  }, [status, session, router]);

  useEffect(() => {
    const errorParam = searchParams.get("error");

    if (errorParam) {
      setError("Invalid credentials. Please try again.");
    }
  }, [searchParams]);

  const redirectByRole = (role?: string | null) => {
    const roleRedirects: Record<string, string> = {
      customer: "/dashboard/customer",
      vendor: "/dashboard/vendor",
      shop_admin: "/dashboard/shop_admin",
    };

    return roleRedirects[role ?? "customer"] ?? "/dashboard/customer";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setLoading(true);
    setError(null);

    try {
      const result = await signIn("credentials", {
        username,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid username or password.");
        return;
      }

      const freshSession = await getSession();
      const role = freshSession?.user?.role;

      if (freshSession?.accessToken) {
        localStorage.setItem("access", freshSession.accessToken as string);
      }

      if (freshSession?.refreshToken) {
        localStorage.setItem("refresh", freshSession.refreshToken as string);
      }

      router.replace(redirectByRole(role));
    } catch (err) {
      console.error("Login error:", err);
      setError("Something went wrong while signing you in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!mounted || status === "loading") {
    return (
      <div className="min-h-screen bg-[#f7fbf8] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-9 w-9 animate-spin text-green-600" />
          <p className="text-sm font-medium text-gray-600">Loading Eco-Shop...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_#dcfce7,_transparent_30%),linear-gradient(135deg,_#f8fafc,_#ffffff,_#ecfdf5)]">
      <div className="min-h-screen grid lg:grid-cols-2">
        {/* Left Brand Panel */}
        <section className="hidden lg:flex relative overflow-hidden bg-gradient-to-br from-green-700 via-green-600 to-emerald-500 text-white p-12">
          <div className="absolute inset-0 opacity-20">
            <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-white blur-3xl" />
            <div className="absolute bottom-10 right-10 h-96 w-96 rounded-full bg-lime-300 blur-3xl" />
          </div>

          <div className="relative z-10 flex flex-col justify-between max-w-xl">
            <div>
              <Link href="/" className="inline-flex items-center gap-3">
                <div className="w-11 h-11 bg-gradient-to-br from-green-600 to-emerald-500 rounded-2xl flex items-center justify-center shadow-md overflow-hidden">
                  <img
                    src="/logo.jpeg"
                    alt="Eco-Shop Logo"
                    className="w-9 h-9 object-contain"
                  />
                </div>
                <span className="text-3xl font-bold tracking-tight">
                  Eco-Shop
                </span>
              </Link>
            </div>

            <div>
              <div className="inline-flex items-center rounded-full bg-white/15 border border-white/20 px-4 py-2 text-sm font-semibold mb-6">
                Sustainable shopping starts here
              </div>

              <h1 className="text-5xl font-bold leading-tight mb-6">
                Sign in to track your greener choices.
              </h1>

              <p className="text-lg text-green-50 leading-8">
                Access your dashboard, review eco-friendly products, manage
                orders, and see your environmental impact in one clean space.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="rounded-2xl bg-white/15 border border-white/20 p-4 backdrop-blur">
                <p className="text-2xl font-bold">CO₂</p>
                <p className="text-sm text-green-50">Impact tracking</p>
              </div>

              <div className="rounded-2xl bg-white/15 border border-white/20 p-4 backdrop-blur">
                <p className="text-2xl font-bold">5★</p>
                <p className="text-sm text-green-50">Product reviews</p>
              </div>

              <div className="rounded-2xl bg-white/15 border border-white/20 p-4 backdrop-blur">
                <p className="text-2xl font-bold">Eco</p>
                <p className="text-sm text-green-50">Verified products</p>
              </div>
            </div>
          </div>
        </section>

        {/* Right Login Panel */}
        <section className="flex items-center justify-center px-4 py-10 sm:px-6 lg:px-12">
          <div className="w-full max-w-md">
            {/* Mobile Brand */}
            <div className="lg:hidden text-center mb-8">
              <Link href="/" className="inline-flex items-center gap-3">
                <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-green-600 to-emerald-500 flex items-center justify-center shadow-md">
                  <Leaf className="h-7 w-7 text-white" />
                </div>
                <span className="text-3xl font-bold text-green-600">
                  Eco-Shop
                </span>
              </Link>
              <p className="mt-3 text-gray-600">
                Sustainable shopping made simple
              </p>
            </div>

            <div className="mb-6 flex justify-between items-center">
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-green-600 transition"
              >
                <Home size={17} />
                Back home
              </Link>

              <Link
                href="/register"
                className="text-sm font-semibold text-green-600 hover:text-green-700 hover:underline"
              >
                Create account
              </Link>
            </div>

            <div className="rounded-3xl bg-white/90 backdrop-blur border border-gray-100 shadow-2xl shadow-green-900/5 p-8">
              <div className="mb-8">
                <p className="text-sm font-semibold text-green-600 mb-2">
                  Welcome back
                </p>
                <h2 className="text-3xl font-bold text-gray-950">
                  Sign in to your account
                </h2>
                <p className="text-gray-600 mt-2">
                  Enter your details to continue to your dashboard.
                </p>
              </div>

              {error && (
                <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4">
                  <div className="flex gap-3">
                    <div className="h-9 w-9 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                      <span className="text-red-600 text-lg">!</span>
                    </div>
                    <div>
                      <p className="font-semibold text-red-900">
                        Login failed
                      </p>
                      <p className="text-sm text-red-700 mt-1">{error}</p>
                    </div>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Username
                  </label>

                  <div className="relative">
                    <User
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      disabled={loading}
                      className="w-full rounded-2xl border border-gray-200 bg-gray-50/80 px-4 py-3.5 pl-12 text-gray-900 outline-none transition focus:border-green-500 focus:bg-white focus:ring-4 focus:ring-green-100 disabled:cursor-not-allowed disabled:opacity-60"
                      placeholder="Enter your username"
                      autoComplete="username"
                      required
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      Password
                    </label>

                    
                  </div>

                  <div className="relative">
                    <Lock
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={loading}
                      className="w-full rounded-2xl border border-gray-200 bg-gray-50/80 px-4 py-3.5 pl-12 pr-12 text-gray-900 outline-none transition focus:border-green-500 focus:bg-white focus:ring-4 focus:ring-green-100 disabled:cursor-not-allowed disabled:opacity-60"
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      required
                    />
                    <Link
                      href="/reset-password"
                      className="text-sm font-semibold text-green-600 hover:text-green-700 hover:underline "
                    >
                      Forgot password?
                    </Link>

                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      disabled={loading}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-green-600 transition disabled:cursor-not-allowed"
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="group w-full rounded-2xl bg-gradient-to-r from-green-600 to-emerald-500 px-5 py-3.5 text-white font-bold shadow-lg shadow-green-600/20 transition hover:from-green-700 hover:to-emerald-600 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader2 size={20} className="animate-spin" />
                      Signing in...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      Sign in
                      <ArrowRight
                        size={20}
                        className="transition group-hover:translate-x-1"
                      />
                    </span>
                  )}
                </button>
              </form>

              <div className="mt-8 pt-6 border-t border-gray-100 text-center">
                <p className="text-sm text-gray-600">
                  Don&apos;t have an account?{" "}
                  <Link
                    href="/register"
                    className="font-bold text-green-600 hover:text-green-700 hover:underline"
                  >
                    Sign up for free
                  </Link>
                </p>
              </div>
            </div>

            <p className="text-center text-xs text-gray-500 mt-6">
              By signing in, you agree to use Eco-Shop responsibly and support
              more transparent sustainable shopping.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f7fbf8] flex items-center justify-center">
          <Loader2 className="h-10 w-10 animate-spin text-green-600" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
