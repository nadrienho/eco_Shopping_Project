"use client";

import { useState, Suspense } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Loader2, CheckCircle2, ArrowLeft } from "lucide-react";

// ─── Leaf SVG mark ────────────────────────────────────────────────────────────
function LeafMark({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path d="M20 4C20 4 6 10 6 24C6 31.732 12.268 38 20 38C27.732 38 34 31.732 34 24C34 10 20 4 20 4Z" fill="currentColor" opacity="0.12"/>
      <path d="M20 4C20 4 6 10 6 24C6 31.732 12.268 38 20 38" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
      <path d="M20 4C20 4 34 10 34 24C34 31.732 27.732 38 20 38" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
      <path d="M20 37V15" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeDasharray="2 3"/>
    </svg>
  );
}

// ─── Subtle grid texture ──────────────────────────────────────────────────────
function GridTexture() {
  return (
    <div
      className="pointer-events-none fixed inset-0"
      aria-hidden
      style={{
        backgroundImage: `
          linear-gradient(rgba(134,239,172,0.06) 1px, transparent 1px),
          linear-gradient(90deg, rgba(134,239,172,0.06) 1px, transparent 1px)
        `,
        backgroundSize: "48px 48px",
      }}
    />
  );
}

// ─── Input with focus ring ────────────────────────────────────────────────────
function Field({
  id, label, type = "text", placeholder, value, onChange, disabled, required, suffix, hint,
}: {
  id: string; label: string; type?: string; placeholder: string;
  value: string; onChange: (v: string) => void; disabled: boolean;
  required?: boolean; suffix?: React.ReactNode; hint?: string;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold tracking-widest uppercase text-gray-400 mb-2">
        {label}{required && <span className="text-green-500 ml-0.5">*</span>}
      </label>
      <div
        className="relative rounded-2xl transition-all duration-200"
        style={{
          boxShadow: focused
            ? "0 0 0 2px #16a34a, 0 4px 16px rgba(22,163,74,0.10)"
            : "0 0 0 1.5px #e5e7eb",
        }}
      >
        <input
          id={id}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          disabled={disabled}
          required={required}
          className={`w-full bg-white rounded-2xl px-4 py-3.5 text-sm text-gray-800 placeholder-gray-300 outline-none disabled:bg-gray-50 disabled:text-gray-400 transition-colors ${suffix ? "pr-12" : ""}`}
        />
        {suffix && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2">{suffix}</div>
        )}
      </div>
      {hint && <p className="mt-1.5 text-[11px] text-gray-400">{hint}</p>}
    </div>
  );
}

function TextareaField({
  id, label, placeholder, value, onChange, disabled, rows = 3,
}: {
  id: string; label: string; placeholder: string;
  value: string; onChange: (v: string) => void; disabled: boolean; rows?: number;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold tracking-widest uppercase text-gray-400 mb-2">{label}</label>
      <div
        className="rounded-2xl transition-all duration-200"
        style={{
          boxShadow: focused
            ? "0 0 0 2px #16a34a, 0 4px 16px rgba(22,163,74,0.10)"
            : "0 0 0 1.5px #e5e7eb",
        }}
      >
        <textarea
          id={id}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          disabled={disabled}
          rows={rows}
          className="w-full bg-white rounded-2xl px-4 py-3.5 text-sm text-gray-800 placeholder-gray-300 outline-none resize-none disabled:bg-gray-50"
        />
      </div>
    </div>
  );
}

// ─── Role card ────────────────────────────────────────────────────────────────
function RoleCard({
  selected, onClick, icon, label, description,
}: {
  selected: boolean; onClick: () => void;
  icon: React.ReactNode; label: string; description: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex-1 relative text-left rounded-2xl px-5 py-4 transition-all duration-200 outline-none"
      style={{
        background: selected ? "#f0fdf4" : "#ffffff",
        boxShadow: selected
          ? "0 0 0 2px #16a34a"
          : "0 0 0 1.5px #e5e7eb",
      }}
    >
      {selected && (
        <span className="absolute top-3 right-3 h-4 w-4 rounded-full bg-green-500 flex items-center justify-center">
          <svg className="h-2.5 w-2.5 text-white" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 12 12">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2 6l3 3 5-5"/>
          </svg>
        </span>
      )}
      <span className="block mb-2 text-2xl">{icon}</span>
      <p className="text-sm font-bold text-gray-800 mb-0.5">{label}</p>
      <p className="text-[11px] text-gray-400 leading-relaxed">{description}</p>
    </button>
  );
}

// ─── Password strength ────────────────────────────────────────────────────────
function StrengthBar({ password }: { password: string }) {
  const strength = password.length === 0 ? 0 : password.length < 8 ? 1 : password.length < 12 ? 2 : 3;
  const labels = ["", "Too short", "Good", "Strong"];
  const colors = ["", "#ef4444", "#f59e0b", "#16a34a"];
  if (!password) return null;
  return (
    <div className="mt-2 flex items-center gap-2">
      <div className="flex gap-1 flex-1">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-[3px] flex-1 rounded-full transition-all duration-300"
            style={{ background: i <= strength ? colors[strength] : "#e5e7eb" }} />
        ))}
      </div>
      <span className="text-[11px] font-semibold transition-colors" style={{ color: colors[strength] }}>
        {labels[strength]}
      </span>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
function RegisterContent() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("customer");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [shopName, setShopName] = useState("");
  const [bio, setBio] = useState("");

  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    if (!username || !email || !password || !confirmPassword) {
      setError("All fields are required.");
      setLoading(false);
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      setLoading(false);
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      setLoading(false);
      return;
    }
    if (role === "vendor" && !shopName.trim()) {
      setError("Shop name is required for vendors.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/register/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username, email, password, role,
          shop_name: role === "vendor" ? shopName : null,
          bio: role === "vendor" ? bio : null,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess("Account created! Redirecting to login…");
        setTimeout(() => router.push("/login"), 2000);
      } else {
        setError(data.error || "Registration failed. Please try again.");
      }
    } catch (err) {
      setError("An unexpected error occurred. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      className="min-h-screen text-gray-900 relative"
      style={{ background: "linear-gradient(155deg, #f8faf8 0%, #ffffff 45%, #f0fdf4 100%)" }}
    >
      <GridTexture />

      {/* ── Top bar ── */}
      <header className="relative z-10 flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
        <Link href="/" className="inline-flex items-center gap-2.5 group">
          <div className="w-11 h-11 bg-gradient-to-br from-green-600 to-emerald-500 rounded-2xl flex items-center justify-center shadow-md overflow-hidden">
              <img
                src="/logo.jpeg"
                alt="Eco-Shop Logo"
                className="w-9 h-9 object-contain"
              />
          </div>
          <span
            className="text-lg font-bold text-gray-800"
            style={{ fontFamily: "'Georgia', 'Times New Roman', serif", letterSpacing: "-0.01em" }}
          >
            Eco-Shop
          </span>
        </Link>

        <div className="flex items-center gap-6">
          <Link href="/" className="hidden sm:inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-600 transition-colors font-medium">
            <ArrowLeft size={14} />
            Home
          </Link>
          <Link
            href="/login"
            className="text-sm font-semibold text-gray-600 hover:text-green-600 transition-colors"
          >
            Sign in
          </Link>
          <Link
            href="/login"
            className="hidden sm:inline-flex text-sm font-semibold text-white bg-green-600 hover:bg-green-700 transition-colors px-4 py-2 rounded-xl shadow-sm shadow-green-600/20"
          >
            Sign in →
          </Link>
        </div>
      </header>

      {/* ── Two-column layout ── */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 pb-16 lg:grid lg:grid-cols-[1fr_480px] lg:gap-16 lg:items-start bg-green-200 rounded-3xl shadow-xl shadow-gray-200/60 border border-gray-100">

        {/* Left: brand copy — sticks while scrolling on desktop */}
        <aside className="hidden lg:flex flex-col justify-start pt-12 sticky top-8">

          {/* Eyebrow */}
          <p className="text-xs font-bold tracking-[0.25em] uppercase text-green-500 mb-6">
            New account
          </p>

          {/* Headline */}
          <h1
            className="text-[3.6rem] leading-[1.06] font-bold text-gray-900 mb-8"
            style={{ fontFamily: "'Georgia', 'Times New Roman', serif", letterSpacing: "-0.025em" }}
          >
            Join a greener<br />
            <span className="text-green-600">community.</span>
          </h1>

          <p className="text-base text-gray-400 leading-relaxed max-w-sm mb-12">
            Whether you're here to shop sustainably or sell eco-friendly products — you're in the right place.
          </p>

          {/* Feature list */}
          <ul className="space-y-5">
            {[
              { icon: "🌍", title: "CO₂ impact tracking", desc: "See your environmental footprint with every order." },
              { icon: "✅", title: "Eco-verified products", desc: "Every listing is reviewed for sustainability credentials." },
              { icon: "⭐", title: "Trusted community", desc: "Real reviews from real eco-conscious shoppers." },
            ].map((f) => (
              <li key={f.title} className="flex items-start gap-4">
                <div className="h-10 w-10 rounded-xl bg-green-50 border border-green-100 flex items-center justify-center flex-shrink-0 text-lg">
                  {f.icon}
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-700 mb-0.5">{f.title}</p>
                  <p className="text-xs text-gray-400 leading-relaxed">{f.desc}</p>
                </div>
              </li>
            ))}
          </ul>

          {/* Decorative leaf watermark */}
          <div className="mt-16 opacity-[0.06]">
            <LeafMark className="h-48 w-48 text-green-600" />
          </div>
        </aside>

        {/* Right: form card */}
        <div className="pt-8 lg:pt-12">

          {/* Mobile heading */}
          <div className="lg:hidden mb-8">
            <p className="text-xs font-bold tracking-[0.25em] uppercase text-green-500 mb-3">New account</p>
            <h1
              className="text-3xl font-bold text-gray-900"
              style={{ fontFamily: "'Georgia', 'Times New Roman', serif", letterSpacing: "-0.02em" }}
            >
              Join the community
            </h1>
          </div>

          {/* Card */}
          <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/60 border border-gray-100 p-8">

            {/* Status banners */}
            {success && (
              <div className="mb-6 flex items-center gap-3 rounded-2xl bg-green-50 border border-green-200 px-4 py-3.5">
                <CheckCircle2 size={18} className="text-green-600 flex-shrink-0" />
                <p className="text-sm font-medium text-green-800">{success}</p>
              </div>
            )}
            {error && (
              <div className="mb-6 flex items-start gap-3 rounded-2xl bg-red-50 border border-red-200 px-4 py-3.5">
                <div className="h-5 w-5 rounded-full bg-red-100 border border-red-300 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-red-600 text-xs font-bold leading-none">!</span>
                </div>
                <p className="text-sm font-medium text-red-800">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Role selection */}
              <div>
                <p className="text-xs font-semibold tracking-widest uppercase text-gray-400 mb-3">
                  I want to…
                </p>
                <div className="flex gap-3">
                  <RoleCard
                    selected={role === "customer"}
                    onClick={() => setRole("customer")}
                    icon="🛍️"
                    label="Shop"
                    description="Browse & buy verified eco products"
                  />
                  <RoleCard
                    selected={role === "vendor"}
                    onClick={() => setRole("vendor")}
                    icon="🌿"
                    label="Sell"
                    description="List and manage sustainable goods"
                  />
                </div>
              </div>

              {/* Divider */}
              <div className="flex items-center gap-3 py-1">
                <div className="flex-1 h-px bg-gray-100" />
                <span className="text-xs text-gray-300 font-medium">Your details</span>
                <div className="flex-1 h-px bg-gray-100" />
              </div>

              {/* Core fields */}
              <Field
                id="username" label="Username" placeholder="choose_a_username"
                value={username} onChange={setUsername} disabled={loading} required
              />

              <Field
                id="email" label="Email address" type="email" placeholder="you@example.com"
                value={email} onChange={setEmail} disabled={loading} required
              />

              <div>
                <Field
                  id="password"
                  label="Password"
                  type={showPassword ? "text" : "password"}
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={setPassword}
                  disabled={loading}
                  required
                  suffix={
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      className="text-gray-300 hover:text-gray-500 transition-colors"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  }
                />
                <StrengthBar password={password} />
              </div>

              <Field
                id="confirmPassword" label="Confirm password" type="password"
                placeholder="Repeat your password"
                value={confirmPassword} onChange={setConfirmPassword} disabled={loading} required
              />

              {/* Vendor extras */}
              {role === "vendor" && (
                <div className="space-y-4 rounded-2xl bg-green-50 border border-green-100 p-5">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="h-1.5 w-1.5 rounded-full bg-green-500" />
                    <p className="text-xs font-semibold tracking-widest uppercase text-green-600">Shop details</p>
                  </div>
                  <Field
                    id="shopName" label="Shop name" placeholder="Your eco shop name"
                    value={shopName} onChange={setShopName} disabled={loading} required
                  />
                  <TextareaField
                    id="bio" label="Shop description"
                    placeholder="Tell shoppers about your eco-friendly products…"
                    value={bio} onChange={setBio} disabled={loading}
                  />
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading || !!success}
                className="group relative w-full rounded-2xl py-4 text-sm font-bold text-white overflow-hidden transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                style={{
                  background: "linear-gradient(135deg, #15803d 0%, #16a34a 60%, #22c55e 100%)",
                  boxShadow: "0 4px 20px rgba(22,163,74,0.30), 0 1px 0 rgba(255,255,255,0.15) inset",
                }}
              >
                <span
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-2xl"
                  style={{ background: "linear-gradient(135deg, #14532d 0%, #15803d 100%)" }}
                />
                <span className="relative flex items-center justify-center gap-2">
                  {loading ? (
                    <><Loader2 size={16} className="animate-spin" />Creating account…</>
                  ) : success ? (
                    <><CheckCircle2 size={16} />All done!</>
                  ) : (
                    <>
                      Create account
                      <svg className="h-4 w-4 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5-5 5M6 12h12"/>
                      </svg>
                    </>
                  )}
                </span>
              </button>
            </form>

            {/* Footer links */}
            <div className="mt-6 pt-6 border-t border-gray-100 text-center space-y-2">
              <p className="text-sm text-gray-400">
                Already have an account?{" "}
                <Link href="/login" className="font-bold text-green-600 hover:text-green-700 transition-colors">
                  Sign in
                </Link>
              </p>
              <p className="text-xs text-gray-300">
                By registering you agree to our{" "}
                <Link href="#" className="underline underline-offset-2 hover:text-gray-500 transition-colors">Terms</Link>
                {" "}and{" "}
                <Link href="#" className="underline underline-offset-2 hover:text-gray-500 transition-colors">Privacy Policy</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    }>
      <RegisterContent />
    </Suspense>
  );
}