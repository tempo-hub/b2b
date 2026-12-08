import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  normalizeIndianMobile,
  otpMatches,
  OtpConfigurationError,
  verifyWidgetAccessToken,
  type OtpChannel,
} from "@/lib/otp";

const maxAttempts = 5;
const verifiedLifetimeMs = 24 * 60 * 60_000;
const otpLifetimeMs = 5 * 60_000;

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid verification request." }, { status: 400 });
  }

  const data = body as Record<string, unknown>;
  const channel: OtpChannel | null =
    data.channel === "EMAIL" || data.channel === "MOBILE" ? data.channel : null;
  const destination =
    channel === "EMAIL"
      ? typeof data.email === "string"
        ? data.email.trim().toLowerCase()
        : ""
      : channel === "MOBILE" && typeof data.mobile === "string"
        ? normalizeIndianMobile(data.mobile) ?? ""
        : "";
  const otp = typeof data.otp === "string" ? data.otp.trim() : "";
  const accessToken =
    typeof data.accessToken === "string" ? data.accessToken.trim() : "";

  if (
    !channel ||
    (channel === "EMAIL" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(destination)) ||
    (channel === "MOBILE" && !/^\d{10}$/.test(destination)) ||
    (channel === "EMAIL" && !/^\d{6}$/.test(otp)) ||
    (channel === "MOBILE" && !accessToken)
  ) {
    return NextResponse.json(
      {
        error:
          channel === "MOBILE"
            ? "Verify the mobile code with MSG91 before continuing."
            : "Enter the 6-digit code sent to your email address.",
      },
      { status: 400 },
    );
  }

  if (channel === "MOBILE") {
    let verifiedIdentifier: string;
    try {
      verifiedIdentifier = await verifyWidgetAccessToken(accessToken);
    } catch (error) {
      if (error instanceof OtpConfigurationError) {
        return NextResponse.json({ error: error.message }, { status: 503 });
      }

      console.error(
        "Failed to verify mobile code with MSG91.",
        error instanceof Error ? error.message : "Unknown verification error",
      );
      return NextResponse.json(
        { error: "Could not verify the mobile code. Please try again." },
        { status: 502 },
      );
    }

    if (normalizeIndianMobile(verifiedIdentifier) !== destination) {
      return NextResponse.json(
        { error: "The verified mobile number does not match this registration." },
        { status: 403 },
      );
    }

    const now = new Date();
    await prisma.otpChallenge.upsert({
      where: {
        channel_destination: { channel, destination },
      },
      create: {
        channel,
        destination,
        otpHash: null,
        expiresAt: new Date(now.getTime() + otpLifetimeMs),
        verifiedAt: now,
      },
      update: {
        otpHash: null,
        attempts: 0,
        sentAt: now,
        expiresAt: new Date(now.getTime() + otpLifetimeMs),
        verifiedAt: now,
      },
    });

    return NextResponse.json({ verified: true });
  }

  const challenge = await prisma.otpChallenge.findUnique({
    where: { channel_destination: { channel, destination } },
  });
  if (!challenge) {
    return NextResponse.json(
      { error: "Request a new verification code and try again." },
      { status: 400 },
    );
  }
  if (challenge.attempts >= maxAttempts) {
    return NextResponse.json(
      { error: "Too many incorrect attempts. Request a new code." },
      { status: 429 },
    );
  }

  const now = new Date();
  const previouslyVerified =
    challenge.verifiedAt !== null &&
    now.getTime() - challenge.verifiedAt.getTime() < verifiedLifetimeMs;
  if (!previouslyVerified && challenge.expiresAt <= now) {
    return NextResponse.json(
      { error: "This code has expired. Request a new one." },
      { status: 410 },
    );
  }

  if (!challenge.otpHash || !otpMatches(channel, destination, otp, challenge.otpHash)) {
    const updated = await prisma.otpChallenge.update({
      where: { id: challenge.id },
      data: { attempts: { increment: 1 } },
      select: { attempts: true },
    });
    return NextResponse.json(
      {
        error:
          updated.attempts >= maxAttempts
            ? "Too many incorrect attempts. Request a new code."
            : "That code does not match. Check it and try again.",
      },
      { status: updated.attempts >= maxAttempts ? 429 : 400 },
    );
  }

  if (!previouslyVerified) {
    await prisma.otpChallenge.update({
      where: { id: challenge.id },
      data: { verifiedAt: now },
    });
  }

  return NextResponse.json({ verified: true });
}
