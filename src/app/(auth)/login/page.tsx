"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, rememberMe }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        setError(
          typeof result?.error === "string"
            ? result.error
            : "Unable to sign in. Please try again.",
        );
        return;
      }

      const redirectTo =
        result?.redirectTo === "/admin" || result?.redirectTo === "/vendor"
          ? result.redirectTo
          : "/dashboard";
      router.replace(redirectTo);
      router.refresh();
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen w-full flex-col lg:flex-row bg-white">
      {/* Left Column: Branding, Value Proposition & Stats */}
      <div className="relative flex flex-col justify-between bg-[#0f172a] px-8 py-12 lg:w-[45%] lg:px-16 lg:py-20 text-white overflow-hidden">
        {/* Subtle background ambient blue glows */}
        <div className="absolute -top-40 -left-40 h-[500px] w-[500px] rounded-full bg-sky-500/10 blur-3xl" />
        <div className="absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-blue-500/10 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-center flex-1 max-w-lg">
          {/* Top Headline & Subtitle */}
          <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold leading-[1.15] tracking-tight mb-4">
            India&apos;s Largest
            <span className="block text-[#18a4e0] mt-1">Inter-City Cab Network</span>
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-10 max-w-md font-normal">
            Book cabs across 2,000+ cities. Trusted by thousands of travel agents nationwide.
          </p>

          {/* Stats 2x2 Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Stat 1 */}
            <div className="rounded-xl border border-slate-800 bg-[#1e293b]/40 backdrop-blur-sm p-5 flex flex-col justify-between">
              <div className="mb-4 flex h-8 w-8 items-center justify-center rounded-lg bg-[#0ea5e9]/10 text-[#0ea5e9]">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                </svg>
              </div>
              <div>
                <div className="text-2xl font-extrabold text-[#0ea5e9]">2,000+</div>
                <div className="text-xs font-medium text-slate-400 mt-0.5">Cities Covered</div>
              </div>
            </div>

            {/* Stat 2 */}
            <div className="rounded-xl border border-slate-800 bg-[#1e293b]/40 backdrop-blur-sm p-5 flex flex-col justify-between">
              <div className="mb-4 flex h-8 w-8 items-center justify-center rounded-lg bg-[#f58216]/10 text-[#f58216]">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
                </svg>
              </div>
              <div>
                <div className="text-2xl font-extrabold text-[#f58216]">20+</div>
                <div className="text-xs font-medium text-slate-400 mt-0.5">Years of Trust</div>
              </div>
            </div>

            {/* Stat 3 */}
            <div className="rounded-xl border border-slate-800 bg-[#1e293b]/40 backdrop-blur-sm p-5 flex flex-col justify-between">
              <div className="mb-4 flex h-8 w-8 items-center justify-center rounded-lg bg-[#0ea5e9]/10 text-[#0ea5e9]">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
                </svg>
              </div>
              <div>
                <div className="text-2xl font-extrabold text-[#0ea5e9]">5K+</div>
                <div className="text-xs font-medium text-slate-400 mt-0.5">Happy Agents</div>
              </div>
            </div>

            {/* Stat 4 */}
            <div className="rounded-xl border border-slate-800 bg-[#1e293b]/40 backdrop-blur-sm p-5 flex flex-col justify-between">
              <div className="mb-4 flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-400/10 text-indigo-400">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
                </svg>
              </div>
              <div>
                <div className="text-2xl font-extrabold text-indigo-400">24/7</div>
                <div className="text-xs font-medium text-slate-400 mt-0.5">Support Available</div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Attribution */}
        <div className="relative z-10 mt-12 flex items-center gap-2 text-xs text-slate-400">
          <svg className="h-4 w-4 shrink-0 text-slate-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
          </svg>
          <span>Secure platform powered by GeoGo Info Tech Pvt Ltd</span>
        </div>
      </div>

      {/* Right Column: Sign In Form Card */}
      <div className="flex flex-1 items-center justify-center px-6 py-12 lg:px-12 bg-[#f8fafc]">
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="mb-8 text-center">
            <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#111827]">
              Sign in to your account
            </h2>
            <p className="mt-2.5 text-sm text-[#18a4e0]">
              Or{" "}
              <Link href="/register" className="font-semibold underline underline-offset-2 hover:text-[#0c89bd]">
                create a new agent account
              </Link>
            </p>
          </div>

          {/* White Form Card */}
          <div className="rounded-2xl bg-white p-7 sm:p-9 shadow-[0_4px_24px_rgba(15,23,42,0.04)] border border-slate-100">
            <form className="space-y-5" onSubmit={handleLogin}>
              {error && (
                <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
                  {error}
                </p>
              )}
              {/* Email Field */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25H4.5a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                    </svg>
                  </span>
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="name@company.com"
                    className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#18a4e0] focus:ring-1 focus:ring-[#18a4e0] focus:outline-none transition-all"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                    </svg>
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-11 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#18a4e0] focus:ring-1 focus:ring-[#18a4e0] focus:outline-none transition-all"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-600"
                  >
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Remember me & Forgot password */}
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-[#18a4e0] focus:ring-[#18a4e0]"
                  />
                  <span>Remember me</span>
                </label>
                <Link href="/forgot-password" className="font-semibold text-[#18a4e0] hover:text-[#0c89bd]">
                  Forgot password?
                </Link>
              </div>

              {/* Action Buttons: Register & Login */}
              <div className="grid grid-cols-2 gap-3.5 pt-2">
                <Link
                  href="/register"
                  className="flex items-center justify-center rounded-xl bg-[#52637a] hover:bg-[#435266] text-white text-sm sm:text-base font-semibold py-3 transition-colors text-center"
                >
                  Register
                </Link>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-[#f58216] hover:bg-[#e0720b] text-white text-sm sm:text-base font-semibold py-3 transition-colors shadow-sm disabled:cursor-not-allowed disabled:opacity-70"
                >
                  <span>{isSubmitting ? "Signing in..." : "Login"}</span>
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                  </svg>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}