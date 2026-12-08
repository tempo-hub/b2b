import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

export type OtpChannel = "EMAIL" | "MOBILE";

export class OtpConfigurationError extends Error {}

export function normalizeIndianMobile(value: string) {
  const digits = value.replace(/\D/g, "");
  const nationalNumber =
    digits.length === 12 && digits.startsWith("91")
      ? digits.slice(2)
      : digits.length === 11 && digits.startsWith("0")
        ? digits.slice(1)
        : digits;

  return /^\d{10}$/.test(nationalNumber) ? nationalNumber : null;
}

export function generateOtp() {
  return String(randomInt(100000, 1000000));
}

export function hashOtp(channel: OtpChannel, destination: string, otp: string) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new OtpConfigurationError("JWT_SECRET is required to issue OTP codes.");
  }

  return createHmac("sha256", secret)
    .update(`${channel}:${destination}:${otp}`)
    .digest("hex");
}

export function otpMatches(
  channel: OtpChannel,
  destination: string,
  otp: string,
  expectedHash: string,
) {
  const actual = Buffer.from(hashOtp(channel, destination, otp), "hex");
  const expected = Buffer.from(expectedHash, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export async function deliverEmailOtp(destination: string, otp: string) {
  const authKey = process.env.MSG91_AUTH_KEY;
  const templateId = process.env.MSG91_EMAIL_TEMPLATE_ID;
  const fromName = process.env.MSG91_EMAIL_FROM_NAME;
  const fromEmail = process.env.MSG91_EMAIL_FROM;
  const domain = process.env.MSG91_EMAIL_DOMAIN;

  if (!authKey || !templateId || !fromName || !fromEmail || !domain) {
    throw new OtpConfigurationError(
      "Email OTP delivery is not configured. Set MSG91_AUTH_KEY, MSG91_EMAIL_TEMPLATE_ID, MSG91_EMAIL_FROM_NAME, MSG91_EMAIL_FROM, and MSG91_EMAIL_DOMAIN.",
    );
  }

  const response = await fetch("https://control.msg91.com/api/v5/email/send", {
    method: "POST",
    headers: {
      authkey: authKey,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      recipients: [
        {
          to: [{ email: destination }],
          variables: { otp },
        },
      ],
      from: { name: fromName, email: fromEmail },
      domain,
      template_id: templateId,
    }),
  });

  const result: unknown = await response.json().catch(() => null);
  const accepted =
    result !== null &&
    typeof result === "object" &&
    "hasError" in result &&
    result.hasError === false;

  if (!response.ok || !accepted) {
    const providerMessage =
      result !== null &&
      typeof result === "object" &&
      "message" in result &&
      typeof result.message === "string"
        ? result.message
        : `MSG91 email delivery failed (HTTP ${response.status}).`;
    throw new Error(providerMessage);
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object";
}

function getVerifiedWidgetIdentifier(value: unknown): string {
  if (!isRecord(value)) return "";

  for (const field of ["identifier", "mobile", "phone", "message"]) {
    const candidate = value[field];
    if (
      typeof candidate === "string" &&
      normalizeIndianMobile(candidate) !== null
    ) {
      return candidate;
    }
  }

  return getVerifiedWidgetIdentifier(value.data);
}

export async function verifyWidgetAccessToken(accessToken: string) {
  const authKey = process.env.MSG91_AUTH_KEY;
  if (!authKey) {
    throw new OtpConfigurationError(
      "MSG91_AUTH_KEY is required to verify mobile OTPs.",
    );
  }

  const response = await fetch(
    "https://control.msg91.com/api/v5/widget/verifyAccessToken",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        authkey: authKey,
        "access-token": accessToken,
      }),
    },
  );

  const responseText = await response.text();
  let result: unknown = null;
  try {
    result = JSON.parse(responseText);
  } catch {
    result = null;
  }

  const providerType =
    isRecord(result) && typeof result.type === "string"
      ? result.type.toLowerCase()
      : "";
  const verifiedIdentifier = getVerifiedWidgetIdentifier(result);

  if (!response.ok || providerType !== "success" || !verifiedIdentifier) {
    throw new Error(
      `MSG91 access-token verification failed (HTTP ${response.status}).`,
    );
  }

  return verifiedIdentifier;
}