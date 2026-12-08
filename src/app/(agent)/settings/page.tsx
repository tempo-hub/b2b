"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  User,
  Lock,
  Mail,
  Phone,
  UploadCloud,
  Building2,
  MapPin,
  Landmark,
  BadgeDollarSign,
  CreditCard,
  Check,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

type SettingsTab = "PERSONAL_INFO" | "PASSWORD";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("PERSONAL_INFO");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [companyAddress, setCompanyAddress] = useState("");
  const [city, setCity] = useState("");
  const [gstNumber, setGstNumber] = useState("");
  const [panNumber, setPanNumber] = useState("");
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState("");

  // Logo upload state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);

  // Feedback banner state
  const [profileSaved, setProfileSaved] = useState(false);

  // Password tab state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordStatus, setPasswordStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      try {
        const response = await fetch("/api/agent/settings", {
          cache: "no-store",
        });
        const result = await response.json();
        if (!response.ok) {
          throw new Error(
            typeof result?.error === "string"
              ? result.error
              : "Unable to load your profile.",
          );
        }
        if (!result?.profile) {
          throw new Error("The profile response was invalid.");
        }

        if (cancelled) return;
        setFullName(result.profile.fullName);
        setEmail(result.profile.email);
        setMobile(result.profile.mobile);
        setCompanyName(result.profile.companyName);
        setCompanyAddress(result.profile.companyAddress);
        setCity(result.profile.city);
        setGstNumber(result.profile.gstNumber);
        setPanNumber(result.profile.panNumber);
        setLogoPreview(result.profile.logoDataUrl);
      } catch (error) {
        if (!cancelled) {
          setProfileError(
            error instanceof Error ? error.message : "Unable to load your profile.",
          );
        }
      } finally {
        if (!cancelled) setProfileLoading(false);
      }
    }

    void loadProfile();
    return () => {
      cancelled = true;
    };
  }, []);

  // Compute 2-letter initials from company name (e.g., "BRICK FIELD" -> "BF")
  const initials = companyName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("") || "BF";

  const handleLogoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLogoError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = [
      "image/png",
      "image/jpeg",
      "image/webp",
      "image/gif",
    ];
    if (!allowedTypes.includes(file.type)) {
      setLogoError("Please upload a PNG, JPG, WebP, or GIF image.");
      return;
    }

    if (file.size > 1024 * 1024) {
      setLogoError("Logo file size must be 1 MB or less.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setLogoPreview(reader.result);
        setProfileSaved(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError("");
    setProfileSaved(false);
    setProfileSaving(true);
    try {
      const response = await fetch("/api/agent/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          gstNumber,
          logoDataUrl: logoPreview,
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(
          typeof result?.error === "string"
            ? result.error
            : "Unable to update your profile.",
        );
      }

      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 3500);
    } catch (error) {
      setProfileError(
        error instanceof Error ? error.message : "Unable to update your profile.",
      );
    } finally {
      setProfileSaving(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordStatus(null);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordStatus({
        type: "error",
        message: "Please fill in all password fields.",
      });
      return;
    }
    if (newPassword.length < 8) {
      setPasswordStatus({
        type: "error",
        message: "New password must be at least 8 characters long.",
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordStatus({
        type: "error",
        message: "New password and confirmation do not match.",
      });
      return;
    }

    try {
      const response = await fetch("/api/agent/settings/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(
          typeof result?.error === "string"
            ? result.error
            : "Unable to update your password.",
        );
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordStatus({
        type: "success",
        message: "Password updated successfully.",
      });
    } catch (error) {
      setPasswordStatus({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to update your password.",
      });
    }
  };

  return (
    <main className="min-h-screen bg-[#f4f7fb] pb-14">
      {/* ==================== DARK NAVY HERO BANNER ==================== */}
      <div className="relative overflow-hidden rounded-b-3xl bg-gradient-to-b from-[#011c48] via-[#042b6b] to-[#083b8c] pt-10 pb-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-amber-500/20 via-sky-400/10 to-transparent"
        />
        <SkylineEdgeDecor />
      </div>

      {/* ==================== MAIN CARD OVERLAPPING BANNER ==================== */}
      <div className="relative z-20 mx-auto -mt-16 max-w-6xl px-4">
        {/* Folder-Style Tabs */}
        <div className="ml-2 flex items-end gap-1.5 sm:ml-4">
          <button
            type="button"
            onClick={() => setActiveTab("PERSONAL_INFO")}
            className={`relative flex items-center gap-2 rounded-t-xl px-4 py-2.5 text-xs font-bold transition-all sm:px-5 sm:py-3 sm:text-sm ${
              activeTab === "PERSONAL_INFO"
                ? "z-20 bg-white text-[#072654] shadow-[0_-2px_10px_rgba(0,0,0,0.08)]"
                : "bg-[#1b3d73]/90 text-white/90 hover:bg-[#234a87] hover:text-white"
            }`}
          >
            <User
              className={`h-4 w-4 ${
                activeTab === "PERSONAL_INFO"
                  ? "text-[#f97316]"
                  : "text-white/80"
              }`}
            />
            <span>Personal Info</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("PASSWORD")}
            className={`relative flex items-center gap-2 rounded-t-xl px-4 py-2.5 text-xs font-bold transition-all sm:px-5 sm:py-3 sm:text-sm ${
              activeTab === "PASSWORD"
                ? "z-20 bg-white text-[#072654] shadow-[0_-2px_10px_rgba(0,0,0,0.08)]"
                : "bg-[#1b3d73]/90 text-white/90 hover:bg-[#234a87] hover:text-white"
            }`}
          >
            <Lock
              className={`h-4 w-4 ${
                activeTab === "PASSWORD" ? "text-[#f97316]" : "text-white/80"
              }`}
            />
            <span>Password</span>
          </button>
        </div>

        {/* ==================== TAB 1: PERSONAL INFO ==================== */}
        {activeTab === "PERSONAL_INFO" && (
          <form
            onSubmit={handleUpdateProfile}
            className="overflow-hidden rounded-2xl bg-white shadow-[0_12px_36px_rgba(7,38,84,0.08)] ring-1 ring-slate-200/80"
          >
            {/* Top Agent Identity & Upload Logo Bar */}
            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 px-6 py-6 sm:flex-row sm:items-center sm:px-8">
              <div className="flex items-center gap-4">
                {/* Dark Navy Initials Square / Uploaded Logo */}
                {logoPreview ? (
                  <img
                    src={logoPreview}
                    alt={`${companyName} logo`}
                    className="h-16 w-16 shrink-0 rounded-2xl border border-slate-200 object-cover shadow-xs"
                  />
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#042b6b] text-xl font-extrabold tracking-wide text-white shadow-xs">
                    {initials}
                  </div>
                )}

                <div>
                  <h1 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                    {fullName || "Agent Name"}
                  </h1>
                  <p className="text-xs font-semibold text-slate-600 sm:text-[13px]">
                    {companyName
                      .toLowerCase()
                      .replace(/\b\w/g, (c) => c.toUpperCase())}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 text-slate-400" />
                      {email}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      {mobile}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right: Upload Logo Button & Helper Caption */}
              <div className="flex flex-col items-start sm:items-end">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handleLogoSelect}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-800 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50"
                >
                  <UploadCloud className="h-4 w-4 text-slate-600" />
                  <span>Upload logo</span>
                </button>
                <p className="mt-1.5 text-[11px] font-medium text-slate-400">
                  Shown in the header. PNG, JPG, WebP or GIF, up to 1 MB.
                </p>
                {logoError && (
                  <p className="mt-1 text-[11px] font-semibold text-red-600">
                    {logoError}
                  </p>
                )}
              </div>
            </div>

            {profileError && (
              <p
                role="alert"
                className="mx-6 mt-5 rounded-xl bg-red-50 px-4 py-3 text-xs font-semibold text-red-700 sm:mx-8"
              >
                {profileError}
              </p>
            )}

            {/* Form Body Sections */}
            <div className="space-y-7 px-6 py-6 sm:px-8">
              {/* ---------- SECTION: YOUR DETAILS ---------- */}
              <div>
                <div className="mb-4 flex items-center gap-3">
                  <span className="shrink-0 text-[11px] font-extrabold tracking-wider text-slate-500 uppercase">
                    YOUR DETAILS
                  </span>
                  <div className="h-px flex-1 bg-slate-100" />
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {/* Full Name (Editable) */}
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      Full name <span className="text-red-500">*</span>
                    </label>
                    <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-[#f8fafc] px-3.5 py-2.5 transition focus-within:border-[#0284c7] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#0284c7]/15">
                      <User className="h-4 w-4 shrink-0 text-slate-400" />
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => {
                          setProfileSaved(false);
                          setFullName(e.target.value);
                        }}
                        className="w-full bg-transparent text-xs font-bold text-slate-900 focus:outline-none sm:text-[13px]"
                      />
                    </div>
                  </div>

                  {/* Email Address (Locked) */}
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      Email address <span className="text-red-500">*</span>
                    </label>
                    <div className="flex items-center justify-between gap-2.5 rounded-xl border border-slate-200/90 bg-[#f1f5f9]/70 px-3.5 py-2.5">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Mail className="h-4 w-4 shrink-0 text-slate-400" />
                        <span className="truncate text-xs font-bold text-slate-700 sm:text-[13px]">
                          {email}
                        </span>
                      </div>
                      <Lock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    </div>
                  </div>

                  {/* Mobile Number (Locked) */}
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      Mobile number
                    </label>
                    <div className="flex items-center justify-between gap-2.5 rounded-xl border border-slate-200/90 bg-[#f1f5f9]/70 px-3.5 py-2.5">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Phone className="h-4 w-4 shrink-0 text-slate-400" />
                        <span className="truncate text-xs font-bold text-slate-700 sm:text-[13px]">
                          {mobile}
                        </span>
                      </div>
                      <Lock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    </div>
                  </div>
                </div>
              </div>

              {/* ---------- SECTION: COMPANY DETAILS ---------- */}
              <div>
                <div className="mb-4 flex items-center gap-3">
                  <span className="shrink-0 text-[11px] font-extrabold tracking-wider text-slate-500 uppercase">
                    COMPANY DETAILS
                  </span>
                  <div className="h-px flex-1 bg-slate-100" />
                </div>

                {/* Row 1: Company Name (1/3) + Company Address (2/3) */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {/* Company Name (Locked) */}
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      Company name <span className="text-red-500">*</span>
                    </label>
                    <div className="flex items-center justify-between gap-2.5 rounded-xl border border-slate-200/90 bg-[#f1f5f9]/70 px-3.5 py-2.5">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Building2 className="h-4 w-4 shrink-0 text-slate-400" />
                        <span className="truncate text-xs font-bold text-slate-700 uppercase sm:text-[13px]">
                          {companyName}
                        </span>
                      </div>
                      <Lock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    </div>
                  </div>

                  {/* Company Address (Locked, spans 2 cols) */}
                  <div className="md:col-span-2">
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      Company address <span className="text-red-500">*</span>
                    </label>
                    <div className="flex items-center justify-between gap-2.5 rounded-xl border border-slate-200/90 bg-[#f1f5f9]/70 px-3.5 py-2.5">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
                        <span className="truncate text-xs font-bold text-slate-700 sm:text-[13px]">
                          {companyAddress}
                        </span>
                      </div>
                      <Lock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    </div>
                  </div>
                </div>

                {/* Row 2: City (Locked) | GST Number (Editable) | PAN Number (Locked) */}
                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                  {/* City (Locked) */}
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      City <span className="text-red-500">*</span>
                    </label>
                    <div className="flex items-center justify-between gap-2.5 rounded-xl border border-slate-200/90 bg-[#f1f5f9]/70 px-3.5 py-2.5">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Landmark className="h-4 w-4 shrink-0 text-slate-400" />
                        <span className="truncate text-xs font-bold text-slate-700 sm:text-[13px]">
                          {city}
                        </span>
                      </div>
                      <Lock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    </div>
                  </div>

                  {/* GST Number (Editable) */}
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      GST number
                    </label>
                    <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-[#f8fafc] px-3.5 py-2.5 transition focus-within:border-[#0284c7] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#0284c7]/15">
                      <BadgeDollarSign className="h-4 w-4 shrink-0 text-slate-400" />
                      <input
                        type="text"
                        maxLength={15}
                        value={gstNumber}
                        onChange={(e) => {
                          setProfileSaved(false);
                          setGstNumber(e.target.value.toUpperCase());
                        }}
                        placeholder="15-character GSTIN"
                        className="w-full bg-transparent text-xs font-bold text-slate-900 uppercase placeholder:font-semibold placeholder:normal-case placeholder:text-slate-400 focus:outline-none sm:text-[13px]"
                      />
                    </div>
                  </div>

                  {/* PAN Number (Locked) */}
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      PAN number
                    </label>
                    <div className="flex items-center justify-between gap-2.5 rounded-xl border border-slate-200/90 bg-[#f1f5f9]/70 px-3.5 py-2.5">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <CreditCard className="h-4 w-4 shrink-0 text-slate-400" />
                        <span className="truncate text-xs font-bold text-slate-700 uppercase sm:text-[13px]">
                          {panNumber}
                        </span>
                      </div>
                      <Lock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Notice & Update Profile Button Footer */}
            <div className="flex flex-col items-start justify-between gap-4 border-t border-slate-100 bg-slate-50/60 px-6 py-4 sm:flex-row sm:items-center sm:px-8">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <Lock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span>
                  Details with a lock are set once. To change one, contact B2B
                  Cab customer care.
                </span>
              </div>

              <div className="flex w-full items-center justify-end gap-3 sm:w-auto">
                {profileSaved && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                    <CheckCircle2 className="h-4 w-4" />
                    Profile updated
                  </span>
                )}
                <button
                  type="submit"
                  disabled={profileLoading || profileSaving}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#f97316] px-6 py-2.5 text-xs font-extrabold text-white shadow-[0_6px_18px_rgba(249,115,22,0.32)] transition hover:bg-[#ea580c] sm:text-sm"
                >
                  <Check className="h-4 w-4 stroke-[2.5]" />
                  <span>Update profile</span>
                </button>
              </div>
            </div>
          </form>
        )}

        {/* ==================== TAB 2: PASSWORD ==================== */}
        {activeTab === "PASSWORD" && (
          <form
            onSubmit={handleUpdatePassword}
            className="overflow-hidden rounded-2xl bg-white shadow-[0_12px_36px_rgba(7,38,84,0.08)] ring-1 ring-slate-200/80"
          >
            <div className="border-b border-slate-100 px-6 py-5 sm:px-8">
              <h2 className="text-base font-extrabold text-slate-900">
                Change Account Password
              </h2>
              <p className="mt-0.5 text-xs font-medium text-slate-500">
                Choose a strong password of at least 8 characters to keep your
                agent wallet secure.
              </p>
            </div>

            <div className="space-y-4 px-6 py-6 sm:max-w-lg sm:px-8">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  Current password <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-[#f8fafc] px-3.5 py-2.5 focus-within:border-[#0284c7] focus-within:bg-white">
                  <Lock className="h-4 w-4 shrink-0 text-slate-400" />
                  <input
                    type={showPasswords ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="w-full bg-transparent text-xs font-semibold text-slate-900 focus:outline-none sm:text-[13px]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  New password <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-[#f8fafc] px-3.5 py-2.5 focus-within:border-[#0284c7] focus-within:bg-white">
                  <Lock className="h-4 w-4 shrink-0 text-slate-400" />
                  <input
                    type={showPasswords ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="w-full bg-transparent text-xs font-semibold text-slate-900 focus:outline-none sm:text-[13px]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  Confirm new password <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center justify-between gap-2.5 rounded-xl border border-slate-200 bg-[#f8fafc] px-3.5 py-2.5 focus-within:border-[#0284c7] focus-within:bg-white">
                  <div className="flex flex-1 items-center gap-2.5">
                    <Lock className="h-4 w-4 shrink-0 text-slate-400" />
                    <input
                      type={showPasswords ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      className="w-full bg-transparent text-xs font-semibold text-slate-900 focus:outline-none sm:text-[13px]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPasswords((v) => !v)}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    {showPasswords ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {passwordStatus && (
                <div
                  className={`flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
                    passwordStatus.type === "success"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {passwordStatus.type === "success" ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0" />
                  )}
                  <span>{passwordStatus.message}</span>
                </div>
              )}
            </div>

            <div className="flex justify-end border-t border-slate-100 bg-slate-50/60 px-6 py-4 sm:px-8">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-[#f97316] px-6 py-2.5 text-xs font-extrabold text-white shadow-[0_6px_18px_rgba(249,115,22,0.32)] transition hover:bg-[#ea580c] sm:text-sm"
              >
                <Check className="h-4 w-4 stroke-[2.5]" />
                <span>Update password</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}

/* ==================== NAVY BANNER EDGE SKYLINE DECOR ==================== */

function SkylineEdgeDecor() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 80"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-14 w-full text-amber-400/20"
    >
      <path
        fill="currentColor"
        d="M0,80 L0,42 L18,42 L18,22 L28,12 L38,22 L38,42 L62,42 L62,28 C74,14 94,14 106,28 L106,42 L134,42 L134,20 L156,20 L156,42 L180,42 L180,80 Z M1260,80 L1260,42 L1284,42 L1284,18 L1296,8 L1308,18 L1308,42 L1336,42 L1336,26 C1348,14 1368,14 1380,26 L1380,42 L1408,42 L1408,22 L1440,22 L1440,80 Z"
      />
    </svg>
  );
}