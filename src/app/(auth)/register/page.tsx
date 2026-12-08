"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Script from "next/script";

const otpLifetimeMs = 5 * 60_000;

const STEPS = [
  { id: 1, label: "Let's get you started" },
  { id: 2, label: "Off to a great start" },
  { id: 3, label: "Verify your email and phone" },
  { id: 4, label: "Business details" },
  { id: 5, label: "PAN verification" },
  { id: 6, label: "Review & submit" },
];

type OtpPayload = {
  channel: "EMAIL" | "MOBILE";
  email?: string;
  mobile?: string;
  otp?: string;
  accessToken?: string;
};

type Msg91Callback = (value: unknown) => void;

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object";
}

declare global {
  interface Window {
    initSendOTP?: (config: {
      widgetId: string;
      tokenAuth: string;
      exposeMethods: boolean;
      captchaRenderId: string;
      success: Msg91Callback;
      failure: Msg91Callback;
    }) => void;
    sendOtp?: (
      identifier: string,
      success: Msg91Callback,
      failure: Msg91Callback,
    ) => void;
    retryOtp?: (
      channel: string | null,
      success: Msg91Callback,
      failure: Msg91Callback,
      reqId?: string,
    ) => void;
    verifyOtp?: (
      otp: string,
      success: Msg91Callback,
      failure: Msg91Callback,
      reqId?: string,
    ) => void;
  }
}

function getMsg91Error(error: unknown) {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  if (isRecord(error) && typeof error.message === "string") {
    return error.message;
  }
  return "MSG91 could not complete mobile verification. Please try again.";
}

function getMsg91RequestId(value: unknown): string | null {
  if (!isRecord(value)) return null;
  for (const key of ["reqId", "reqid", "req_id", "requestId"]) {
    if (typeof value[key] === "string") return value[key];
  }
  for (const key of ["data", "result"]) {
    const requestId = getMsg91RequestId(value[key]);
    if (requestId) return requestId;
  }
  return null;
}

function getMsg91AccessToken(value: unknown): string | null {
  if (typeof value === "string") {
    return value.startsWith("eyJ") && value.split(".").length === 3
      ? value
      : null;
  }
  if (!isRecord(value)) return null;
  for (const key of ["access-token", "accessToken", "access_token", "token"]) {
    if (typeof value[key] === "string") return value[key];
  }
  for (const key of ["message", "data", "result"]) {
    const accessToken = getMsg91AccessToken(value[key]);
    if (accessToken) return accessToken;
  }
  return null;
}

function callMsg91(
  method: "sendOtp" | "retryOtp" | "verifyOtp",
  value: string,
  requestId?: string | null,
): Promise<unknown> {
  return new Promise((resolve, reject) => {
    if (method === "sendOtp" && window.sendOtp) {
      window.sendOtp(value, resolve, reject);
      return;
    }
    if (method === "retryOtp" && window.retryOtp) {
      window.retryOtp(value, resolve, reject, requestId ?? undefined);
      return;
    }
    if (method === "verifyOtp" && window.verifyOtp) {
      window.verifyOtp(value, resolve, reject, requestId ?? undefined);
      return;
    }
    reject(new Error("MSG91 mobile verification is not ready. Please retry."));
  });
}

function OtpCodeInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const inputs = useRef<Array<HTMLInputElement | null>>([]);

  const updateFrom = (index: number, inputValue: string) => {
    const digits = inputValue.replace(/\D/g, "");
    if (digits.length > 1) {
      const nextValue = (value.slice(0, index) + digits).slice(0, 6);
      onChange(nextValue);
      inputs.current[Math.min(nextValue.length, 5)]?.focus();
      return;
    }

    const nextValue = `${value.slice(0, index)}${digits}${value.slice(index + 1)}`.slice(0, 6);
    onChange(nextValue);
    if (digits && index < 5) inputs.current[index + 1]?.focus();
  };

  return (
    <div role="group" aria-label={label} className="flex gap-2 sm:gap-3">
      {Array.from({ length: 6 }, (_, index) => (
        <input
          key={index}
          ref={(input) => {
            inputs.current[index] = input;
          }}
          type="text"
          inputMode="numeric"
          maxLength={6}
          autoComplete={index === 0 ? "one-time-code" : "off"}
          aria-label={`${label}, digit ${index + 1}`}
          value={value[index] ?? ""}
          onChange={(event) => updateFrom(index, event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Backspace" && !value[index] && index > 0) {
              inputs.current[index - 1]?.focus();
            } else if (event.key === "ArrowLeft" && index > 0) {
              inputs.current[index - 1]?.focus();
            } else if (event.key === "ArrowRight" && index < 5) {
              inputs.current[index + 1]?.focus();
            }
          }}
          onPaste={(event) => {
            event.preventDefault();
            updateFrom(index, event.clipboardData.getData("text"));
          }}
          className="h-12 w-10 rounded-lg border border-slate-200 text-center text-lg font-semibold text-slate-900 focus:border-[#00a8e8] focus:outline-none focus:ring-1 focus:ring-[#00a8e8] sm:h-14 sm:w-12"
        />
      ))}
    </div>
  );
}

async function submitOtp(
  action: "send" | "verify",
  payload: OtpPayload,
): Promise<{ expiresAt?: number }> {
  const response = await fetch(`/api/auth/otp/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      typeof result?.error === "string"
        ? result.error
        : "Unable to verify your contact details. Please try again.",
    );
  }
  return result !== null &&
    typeof result === "object" &&
    "expiresAt" in result &&
    typeof result.expiresAt === "number"
    ? { expiresAt: result.expiresAt }
    : {};
}

function getOtpExpiry(...results: Array<{ expiresAt?: number }>) {
  const expiries = results
    .map((result) => result.expiresAt)
    .filter((expiresAt): expiresAt is number => typeof expiresAt === "number");
  return expiries.length > 0
    ? Math.min(...expiries, Date.now() + otpLifetimeMs)
    : Date.now() + otpLifetimeMs;
}

export default function RegisterPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    mobile: "",
    email: "",
    mobileOtp: "",
    emailOtp: "",
    gstNumber: "",
    companyName: "",
    panNumber: "",
    panHolderName: "",
    password: "",
    acceptTerms: false,
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [otpExpiresAt, setOtpExpiresAt] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [isMsg91Ready, setIsMsg91Ready] = useState(false);
  const [mobileRequestId, setMobileRequestId] = useState<string | null>(null);
  const mobileAccessToken = useRef<string | null>(null);

  const initializeMsg91Widget = async () => {
    setIsMsg91Ready(false);
    try {
      const response = await fetch("/api/auth/otp/widget-config", {
        cache: "no-store",
      });
      const config: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(
          isRecord(config) && typeof config.error === "string"
            ? config.error
            : "MSG91 mobile verification is not configured.",
        );
      }
      if (
        !isRecord(config) ||
        typeof config.widgetId !== "string" ||
        typeof config.tokenAuth !== "string" ||
        !window.initSendOTP
      ) {
        throw new Error("MSG91 mobile verification could not be initialized.");
      }

      window.initSendOTP({
        widgetId: config.widgetId,
        tokenAuth: config.tokenAuth,
        exposeMethods: true,
        captchaRenderId: "msg91-register-captcha",
        success: (result) => {
          const accessToken = getMsg91AccessToken(result);
          if (accessToken) mobileAccessToken.current = accessToken;
        },
        failure: (reason) => setError(getMsg91Error(reason)),
      });
      setIsMsg91Ready(true);
    } catch (initializationError) {
      setError(getMsg91Error(initializationError));
    }
  };

  useEffect(() => {
    if (!otpExpiresAt || currentStep !== 3) return;

    const updateCountdown = () => {
      setSecondsLeft(Math.max(0, Math.ceil((otpExpiresAt - Date.now()) / 1000)));
    };
    updateCountdown();
    const interval = window.setInterval(updateCountdown, 1000);
    return () => window.clearInterval(interval);
  }, [currentStep, otpExpiresAt]);

  const handleNext = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      if (currentStep === 2) {
        if (!isMsg91Ready || !window.sendOtp) {
          throw new Error("MSG91 mobile verification is still loading. Please retry.");
        }
        const emailResult = await submitOtp("send", {
          channel: "EMAIL",
          email: formData.email,
        });
        mobileAccessToken.current = null;
        const mobileResult = await callMsg91("sendOtp", `91${formData.mobile}`);
        setMobileRequestId(getMsg91RequestId(mobileResult));
        setOtpExpiresAt(getOtpExpiry(emailResult));
        setCurrentStep(3);
        return;
      }

      if (currentStep === 3) {
        if (Date.now() >= (otpExpiresAt ?? 0)) {
          throw new Error("Your codes have expired. Request new codes to continue.");
        }
        if (!/^\d{6}$/.test(formData.emailOtp) || !/^\d{6}$/.test(formData.mobileOtp)) {
          throw new Error("Enter the 6-digit code sent to both your email and mobile.");
        }
        await submitOtp("verify", {
          channel: "EMAIL",
          email: formData.email,
          otp: formData.emailOtp,
        });
        const widgetResult = await callMsg91(
          "verifyOtp",
          formData.mobileOtp,
          mobileRequestId,
        );
        const accessToken =
          getMsg91AccessToken(widgetResult) ?? mobileAccessToken.current;
        if (!accessToken) {
          throw new Error("MSG91 did not confirm the mobile verification. Please retry.");
        }
        await submitOtp("verify", {
          channel: "MOBILE",
          mobile: formData.mobile,
          otp: formData.mobileOtp,
          accessToken,
        });
        setCurrentStep(4);
        return;
      }

      if (currentStep < STEPS.length) {
        setCurrentStep((previous) => previous + 1);
        return;
      }

      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          mobile: formData.mobile,
          email: formData.email,
          gstNumber: formData.gstNumber,
          companyName: formData.companyName,
          panNumber: formData.panNumber,
          panHolderName: formData.panHolderName,
          password: formData.password,
          acceptTerms: formData.acceptTerms,
        }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(
          typeof result?.error === "string"
            ? result.error
            : "Unable to create your account. Please try again.",
        );
      }

      router.push("/dashboard");
      router.refresh();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to reach the server. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const resendCodes = async () => {
    setError("");
    setIsSubmitting(true);
    try {
      if (!isMsg91Ready || !window.retryOtp) {
        throw new Error("MSG91 mobile verification is still loading. Please retry.");
      }
      const emailResult = await submitOtp("send", {
        channel: "EMAIL",
        email: formData.email,
      });
      mobileAccessToken.current = null;
      const mobileResult = await callMsg91("retryOtp", "11", mobileRequestId);
      setMobileRequestId(getMsg91RequestId(mobileResult) ?? mobileRequestId);
      setFormData((previous) => ({ ...previous, emailOtp: "", mobileOtp: "" }));
      setOtpExpiresAt(getOtpExpiry(emailResult));
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to resend verification codes. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col lg:flex-row bg-white">
      {/* Left Column: Branding, Value Proposition & Testimonial */}
      <div className="relative flex flex-col justify-between bg-[#0f172a] px-8 py-12 lg:w-[45%] lg:px-16 lg:py-16 text-white overflow-hidden">
        <div className="absolute -top-40 -left-40 h-[500px] w-[500px] rounded-full bg-sky-500/10 blur-3xl" />
        <div className="absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-blue-500/10 blur-3xl" />

        <div className="relative z-10 flex flex-col flex-1 justify-center max-w-lg">
          <h1 className="text-3xl sm:text-[38px] font-extrabold leading-[1.15] tracking-tight mb-4">
            Grow Your Travel
            <span className="block text-[#18a4e0] mt-1">
              Business with B2B CAB.
            </span>
          </h1>
          <p className="text-slate-300 text-sm leading-relaxed mb-8 font-normal">
            Join India&apos;s largest inter-city cab network. Book across 2,000+
            cities with zero cancellations.
          </p>

          {/* Stat Badges Row */}
          <div className="flex flex-wrap gap-2.5 mb-10">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#1e293b]/50 px-3.5 py-2 text-xs font-semibold text-slate-200">
              <svg
                className="h-4 w-4 text-[#0ea5e9]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
                />
              </svg>
              <span>2,000+ Cities</span>
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#1e293b]/50 px-3.5 py-2 text-xs font-semibold text-slate-200">
              <svg
                className="h-4 w-4 text-emerald-400"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"
                />
              </svg>
              <span>5,000+ Agents</span>
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#1e293b]/50 px-3.5 py-2 text-xs font-semibold text-slate-200">
              <svg
                className="h-4 w-4 text-amber-500"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
                />
              </svg>
              <span>20+ Years</span>
            </span>
          </div>

          {/* Value Propositions */}
          <div className="space-y-5 mb-12">
            <div className="flex gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-500/10 text-sky-400">
                <span className="text-sm font-bold">₹</span>
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">
                  Better rides. Better prices. Always.
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Book a cab, earn commission. Every trip pays you.
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244"
                  />
                </svg>
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">
                  Free to Join. Always Free.
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  No fees. No targets. Start booking whenever you want.
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-400">
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
                  />
                </svg>
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">
                  Zero Cancellations
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Guaranteed rides. GST invoices.
                </p>
              </div>
            </div>
          </div>

          {/* Testimonial */}
          <div className="border-t border-slate-800/80 pt-6">
            <div className="flex items-center gap-1 text-amber-400 mb-2">
              {"★".repeat(5)}
            </div>
            <p className="text-xs italic text-slate-300 leading-relaxed max-w-sm">
              &ldquo;B2B CAB has transformed my travel agency. The commission
              structure is transparent and payouts are always on time.&rdquo;
            </p>
            <div className="mt-2.5 flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-sky-600 text-[10px] font-bold text-white">
                R
              </div>
              <span className="text-xs font-semibold text-white">
                Rajesh Kumar
              </span>
              <span className="text-[10px] text-slate-400">— Mumbai</span>
            </div>
          </div>
        </div>

        {/* Left Bottom Dots */}
        <div className="mt-8 flex gap-1.5">
          {STEPS.map((step) => (
            <span
              key={step.id}
              className={`h-1.5 rounded-full transition-all duration-200 ${
                step.id === currentStep
                  ? "w-6 bg-[#18a4e0]"
                  : "w-1.5 bg-slate-700"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Right Column: Complete 6-Step Registration Form */}
      <div className="flex flex-1 items-center justify-center px-6 py-12 lg:px-12 bg-[#f8fafc]">
        <div className="w-full max-w-lg">
          {/* Top Heading & 6-Step Progress Bar */}
          <div className="mb-7 text-center">
            <h2 className="text-2xl sm:text-[28px] font-extrabold text-[#111827]">
              Create your B2B account
            </h2>
            <p className="mt-2 text-sm text-[#6b7280]">
              Takes about 2 minutes — and you&apos;re booking cabs the same day.
            </p>

            <div className="mt-5">
              <div className="text-xs font-bold text-[#00a8e8]">
                {STEPS[currentStep - 1].label}
              </div>
              <div className="mt-2.5 flex items-center justify-center gap-1.5">
                {STEPS.map((step) => (
                  <div
                    key={step.id}
                    className={`h-1.5 rounded-full transition-all duration-200 ${
                      step.id < currentStep
                        ? "w-8 bg-[#00a8e8]"
                        : step.id === currentStep
                        ? "w-10 bg-[#7dd3fc]"
                        : "w-3.5 bg-slate-200"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Completed Summary Pills for Previous Steps */}
          <div className="space-y-2.5 mb-4">
            {/* Step 1 Summary Pill */}
            {currentStep >= 2 && (
              <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-[#f1f5f9]/70 px-5 py-3">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#d1fae5] text-[#059669]">
                    <svg
                      className="h-3.5 w-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M4.5 12.75l6 6 9-13.5"
                      />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      YOUR NAME
                    </div>
                    <div className="text-sm font-bold text-[#111827]">
                      {`${formData.firstName} ${formData.lastName}`.trim()}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="text-xs font-bold uppercase tracking-wider text-[#00a8e8] hover:text-[#0284c7]"
                >
                  EDIT
                </button>
              </div>
            )}

            {/* Step 2/3 Summary Pill */}
            {currentStep >= 4 && (
              <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-[#f1f5f9]/70 px-5 py-3">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#d1fae5] text-[#059669]">
                    <svg
                      className="h-3.5 w-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M4.5 12.75l6 6 9-13.5"
                      />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      VERIFIED CONTACT
                    </div>
                    <div className="text-sm font-bold text-[#111827]">
                      +91 {formData.mobile} • {formData.email}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsMsg91Ready(false);
                    setCurrentStep(2);
                  }}
                  className="text-xs font-bold uppercase tracking-wider text-[#00a8e8] hover:text-[#0284c7]"
                >
                  EDIT
                </button>
              </div>
            )}

            {/* Step 4 Summary Pill */}
            {currentStep >= 5 && (
              <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-[#f1f5f9]/70 px-5 py-3">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#d1fae5] text-[#059669]">
                    <svg
                      className="h-3.5 w-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M4.5 12.75l6 6 9-13.5"
                      />
                    </svg>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      BUSINESS DETAILS
                    </div>
                    <div className="text-sm font-bold text-[#111827]">
                      {formData.companyName}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentStep(4)}
                  className="text-xs font-bold uppercase tracking-wider text-[#00a8e8] hover:text-[#0284c7]"
                >
                  EDIT
                </button>
              </div>
            )}
          </div>

          {/* Main Active Form Card */}
          <div className="rounded-2xl bg-white p-7 sm:p-9 shadow-[0_4px_24px_rgba(15,23,42,0.04)] border border-slate-100">
            <form onSubmit={handleNext}>
              {(currentStep === 2 || currentStep === 3) && (
                <Script
                  src="https://verify.msg91.com/otp-provider.js"
                  onReady={() => void initializeMsg91Widget()}
                  onError={() =>
                    setError("Could not load MSG91 mobile verification. Please try again.")
                  }
                />
              )}
              {error && (
                <p role="alert" className="mb-5 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
                  {error}
                </p>
              )}
              {(currentStep === 2 || currentStep === 3) && (
                <div className="mb-5">
                  <p className="mb-2 text-xs font-semibold text-slate-600">
                    Complete the MSG91 security check if it appears.
                  </p>
                  <div
                    id="msg91-register-captcha"
                    aria-label="MSG91 security check"
                    className="min-h-12"
                  />
                </div>
              )}
              {/* STEP 1: Name */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e0f2fe] text-[#00a8e8]">
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                        />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-[#111827]">
                        What should we call you?
                      </h3>
                      <p className="text-xs text-[#6b7280] mt-0.5">
                        Enter your full name as it appears on official documents.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        First name
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.firstName}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            firstName: e.target.value,
                          })
                        }
                        placeholder="John"
                        className="w-full rounded-xl border border-slate-200 py-3 px-4 text-sm text-slate-900 placeholder:text-slate-300 focus:border-[#00a8e8] focus:ring-1 focus:ring-[#00a8e8] focus:outline-none transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        Last name
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.lastName}
                        onChange={(e) =>
                          setFormData({ ...formData, lastName: e.target.value })
                        }
                        placeholder="Doe"
                        className="w-full rounded-xl border border-slate-200 py-3 px-4 text-sm text-slate-900 placeholder:text-slate-300 focus:border-[#00a8e8] focus:ring-1 focus:ring-[#00a8e8] focus:outline-none transition-all"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#00a8e8] hover:bg-[#0284c7] text-white text-sm sm:text-base font-semibold py-3.5 transition-colors shadow-sm"
                  >
                    <span>Continue</span>
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                      />
                    </svg>
                  </button>
                </div>
              )}

              {/* STEP 2: Verify Contact Details */}
              {currentStep === 2 && (
                <div className="space-y-5">
                  <div className="flex items-center gap-3.5 mb-2">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e0f2fe] text-[#00a8e8]">
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"
                        />
                      </svg>
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold text-[#111827]">
                      Verify your contact details
                    </h3>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Mobile number
                    </label>
                    <div className="flex overflow-hidden rounded-xl border border-slate-200 focus-within:border-[#00a8e8] focus-within:ring-1 focus-within:ring-[#00a8e8] transition-all">
                      <span className="flex items-center border-r border-slate-200 bg-slate-50/70 px-3.5 text-sm font-semibold text-slate-700 select-none">
                        +91
                      </span>
                      <input
                        type="tel"
                        required
                        maxLength={10}
                        pattern="[0-9]{10}"
                        value={formData.mobile}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            mobile: e.target.value.replace(/\D/g, ""),
                          })
                        }
                        placeholder="9876543210"
                        className="w-full py-3 px-4 text-sm text-slate-900 placeholder:text-slate-300 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Email address
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      placeholder="you@company.com"
                      className="w-full rounded-xl border border-slate-200 py-3 px-4 text-sm text-slate-900 placeholder:text-slate-300 focus:border-[#00a8e8] focus:ring-1 focus:ring-[#00a8e8] focus:outline-none transition-all"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting || !isMsg91Ready}
                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#00a8e8] hover:bg-[#0284c7] text-white text-sm sm:text-base font-semibold py-3.5 transition-colors shadow-sm"
                  >
                    <span>
                      {isSubmitting
                        ? "Sending codes..."
                        : isMsg91Ready
                          ? "Send verification codes"
                          : "Preparing SMS verification..."}
                    </span>
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                      />
                    </svg>
                  </button>
                </div>
              )}

              {/* STEP 3: Confirm contact details */}
              {currentStep === 3 && (
                <div className="space-y-5">
                  <div className="flex items-center gap-3.5 mb-2">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e0f2fe] text-[#00a8e8]">
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
                        />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-[#111827]">
                        Verify your email and mobile
                      </h3>
                      <p className="text-xs text-[#6b7280] mt-0.5">
                        Enter the 6-digit codes we sent to your email and phone.
                        Codes expire in 5 minutes.
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Email code sent to {formData.email}
                    </label>
                    <OtpCodeInput
                      label="Email verification code"
                      value={formData.emailOtp}
                      onChange={(emailOtp) =>
                        setFormData((previous) => ({ ...previous, emailOtp }))
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      SMS code sent to +91 {formData.mobile}
                    </label>
                    <OtpCodeInput
                      label="SMS verification code"
                      value={formData.mobileOtp}
                      onChange={(mobileOtp) =>
                        setFormData((previous) => ({ ...previous, mobileOtp }))
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span aria-live="polite">
                      {secondsLeft > 0
                        ? `Code expires in ${String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:${String(secondsLeft % 60).padStart(2, "0")}`
                        : "Your codes have expired."}
                    </span>
                    {secondsLeft === 0 && (
                      <button
                        type="button"
                        onClick={resendCodes}
                        disabled={isSubmitting || !isMsg91Ready}
                        className="font-semibold text-[#0284c7] hover:text-[#0369a1] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isSubmitting ? "Resending..." : "Resend codes"}
                      </button>
                    )}
                  </div>

                  <div className="flex gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setCurrentStep(2)}
                      className="w-1/3 rounded-xl border border-slate-200 py-3.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex w-2/3 items-center justify-center gap-2 rounded-xl bg-[#00a8e8] hover:bg-[#0284c7] text-white text-sm sm:text-base font-semibold py-3.5 transition-colors shadow-sm"
                    >
                      <span>{isSubmitting ? "Verifying..." : "Verify & Continue"}</span>
                      <svg
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 4: GST Number */}
              {currentStep === 4 && (
                <div className="space-y-5">
                  <div className="flex items-center gap-3.5 mb-2">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e0f2fe] text-[#00a8e8]">
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21"
                        />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-[#111827]">
                        Enter your business details
                      </h3>
                      <p className="text-xs text-[#6b7280] mt-0.5">
                        Company name is required. Add a GSTIN if your business is GST-registered.
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      GSTIN (optional)
                    </label>
                    <input
                      type="text"
                      maxLength={15}
                      value={formData.gstNumber}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          gstNumber: e.target.value.toUpperCase(),
                        })
                      }
                      placeholder="Optional"
                      className="w-full rounded-xl border border-slate-200 py-3 px-4 text-sm uppercase tracking-wider font-semibold text-slate-900 placeholder:text-slate-300 focus:border-[#00a8e8] focus:ring-1 focus:ring-[#00a8e8] focus:outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Registered Agency / Company Name
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.companyName}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          companyName: e.target.value,
                        })
                      }
                      placeholder="Apex Travels Pvt Ltd"
                      className="w-full rounded-xl border border-slate-200 py-3 px-4 text-sm text-slate-900 placeholder:text-slate-300 focus:border-[#00a8e8] focus:ring-1 focus:ring-[#00a8e8] focus:outline-none transition-all"
                    />
                  </div>

                  <div className="flex gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setCurrentStep(3)}
                      className="w-1/3 rounded-xl border border-slate-200 py-3.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      className="flex w-2/3 items-center justify-center gap-2 rounded-xl bg-[#00a8e8] hover:bg-[#0284c7] text-white text-sm sm:text-base font-semibold py-3.5 transition-colors shadow-sm"
                    >
                      <span>Continue</span>
                      <svg
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 5: PAN Number */}
              {currentStep === 5 && (
                <div className="space-y-5">
                  <div className="flex items-center gap-3.5 mb-2">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e0f2fe] text-[#00a8e8]">
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15 9h3.75M15 12h3.75M15 15h3.75M4.5 19.5h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5zm6-10.125a1.875 1.875 0 11-3.75 0 1.875 1.875 0 013.75 0zm1.294 6.336a6.721 6.721 0 01-3.17.789 6.721 6.721 0 01-3.168-.789 3.376 3.376 0 016.338 0z"
                        />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-[#111827]">
                        Verify PAN details
                      </h3>
                      <p className="text-xs text-[#6b7280] mt-0.5">
                        Enter business or proprietor PAN for TDS &amp; payout
                        compliance.
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      10-Character PAN Number
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={10}
                      value={formData.panNumber}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          panNumber: e.target.value.toUpperCase(),
                        })
                      }
                      placeholder="ABCDE1234F"
                      className="w-full rounded-xl border border-slate-200 py-3 px-4 text-sm uppercase tracking-wider font-semibold text-slate-900 placeholder:text-slate-300 focus:border-[#00a8e8] focus:ring-1 focus:ring-[#00a8e8] focus:outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Name as on PAN Card
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.panHolderName}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          panHolderName: e.target.value,
                        })
                      }
                      placeholder="John Doe"
                      className="w-full rounded-xl border border-slate-200 py-3 px-4 text-sm text-slate-900 placeholder:text-slate-300 focus:border-[#00a8e8] focus:ring-1 focus:ring-[#00a8e8] focus:outline-none transition-all"
                    />
                  </div>

                  <div className="flex gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setCurrentStep(4)}
                      className="w-1/3 rounded-xl border border-slate-200 py-3.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      className="flex w-2/3 items-center justify-center gap-2 rounded-xl bg-[#00a8e8] hover:bg-[#0284c7] text-white text-sm sm:text-base font-semibold py-3.5 transition-colors shadow-sm"
                    >
                      <span>Continue</span>
                      <svg
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 6: Final Review, Password & Submit */}
              {currentStep === 6 && (
                <div className="space-y-5">
                  <div className="flex items-center gap-3.5 mb-2">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#d1fae5] text-[#059669]">
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-[#111827]">
                        Create password &amp; submit
                      </h3>
                      <p className="text-xs text-[#6b7280] mt-0.5">
                        Review your details and set a password for your agent
                        login.
                      </p>
                    </div>
                  </div>

                  {/* Quick Summary Box */}
                  <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 text-xs space-y-1.5 text-slate-600">
                    <div className="flex justify-between">
                      <span className="text-slate-400">PAN Number:</span>
                      <span className="font-bold text-slate-800">
                        {formData.panNumber}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">GSTIN:</span>
                      <span className="font-bold text-slate-800">
                        {formData.gstNumber || "Not provided"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Agency:</span>
                      <span className="font-bold text-slate-800">
                        {formData.companyName}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Create Account Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={formData.password}
                      onChange={(e) =>
                        setFormData({ ...formData, password: e.target.value })
                      }
                      placeholder="Minimum 8 characters"
                      className="w-full rounded-xl border border-slate-200 py-3 px-4 text-sm text-slate-900 placeholder:text-slate-300 focus:border-[#00a8e8] focus:ring-1 focus:ring-[#00a8e8] focus:outline-none transition-all"
                    />
                  </div>

                  <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      required
                      checked={formData.acceptTerms}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          acceptTerms: e.target.checked,
                        })
                      }
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#00a8e8] focus:ring-[#00a8e8]"
                    />
                    <span>
                      I confirm that the business and PAN details provided are
                      accurate and agree to the{" "}
                      <Link
                        href="/terms"
                        className="font-semibold text-[#00a8e8] underline"
                      >
                        Partner Terms &amp; Conditions
                      </Link>
                      .
                    </span>
                  </label>

                  <div className="flex gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setCurrentStep(5)}
                      className="w-1/3 rounded-xl border border-slate-200 py-3.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex w-2/3 items-center justify-center gap-2 rounded-xl bg-[#f58216] hover:bg-[#e0720b] text-white text-sm sm:text-base font-semibold py-3.5 transition-colors shadow-sm"
                    >
                      <span>{isSubmitting ? "Creating account..." : "Create B2B Account"}</span>
                      <svg
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M4.5 12.75l6 6 9-13.5"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>

          {/* Bottom Sign In Link */}
          <div className="mt-6 text-center text-sm text-slate-500">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-[#00a8e8] hover:text-[#0284c7]"
            >
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}