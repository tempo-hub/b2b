import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  deliverEmailOtp,
  generateOtp,
  hashOtp,
  OtpConfigurationError,
  type OtpChannel,
} from "@/lib/otp";

const resendCooldownMs = 60_000;
const otpLifetimeMs = 5 * 60_000;

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid OTP request." }, { status: 400 });
  }

  const data = body as Record<string, unknown>;
  const channel: OtpChannel | null =
    data.channel === "EMAIL" || data.channel === "MOBILE" ? data.channel : null;
  if (!channel) {
    return NextResponse.json({ error: "Invalid OTP request." }, { status: 400 });
  }
  if (channel === "MOBILE") {
    return NextResponse.json(
      { error: "Mobile OTP must be sent through the MSG91 Web SDK." },
      { status: 400 },
    );
  }

  const destination =
    typeof data.email === "string" ? data.email.trim().toLowerCase() : "";

  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(destination)
  ) {
    return NextResponse.json(
      { error: "Enter a valid email address." },
      { status: 400 },
    );
  }

  const existingUser = await prisma.user.findFirst({
    where: { email: destination },
    select: { id: true },
  });
  if (existingUser) {
    return NextResponse.json(
      { error: "An account already uses this contact detail." },
      { status: 409 },
    );
  }

  const existingChallenge = await prisma.otpChallenge.findUnique({
    where: { channel_destination: { channel, destination } },
    select: { sentAt: true, verifiedAt: true, expiresAt: true },
  });
  const now = new Date();
  if (
    existingChallenge?.verifiedAt &&
    now.getTime() - existingChallenge.verifiedAt.getTime() < 24 * 60 * 60_000
  ) {
    return NextResponse.json({
      sent: true,
      alreadyVerified: true,
      expiresAt: existingChallenge.expiresAt.getTime(),
    });
  }
  if (
    existingChallenge &&
    now.getTime() - existingChallenge.sentAt.getTime() < resendCooldownMs
  ) {
    return NextResponse.json({
      sent: true,
      alreadySent: true,
      expiresAt: existingChallenge.expiresAt.getTime(),
    });
  }

  const otp = generateOtp();
  const expiresAt = new Date(now.getTime() + otpLifetimeMs);
  let otpHash: string;
  try {
    otpHash = hashOtp(channel, destination, otp);
    await deliverEmailOtp(destination, otp);
  } catch (error) {
    if (error instanceof OtpConfigurationError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }

    console.error(
      `Failed to deliver ${channel.toLowerCase()} verification code.`,
      error instanceof Error ? error.message : "Unknown delivery error",
    );
    return NextResponse.json(
      {
        error: "Could not send the verification code. Please try again later.",
      },
      { status: 502 },
    );
  }

  await prisma.otpChallenge.upsert({
    where: { channel_destination: { channel, destination } },
    create: {
      channel,
      destination,
      otpHash,
      expiresAt,
    },
    update: {
      otpHash,
      attempts: 0,
      sentAt: now,
      expiresAt,
      verifiedAt: null,
    },
  });

  return NextResponse.json({ sent: true, expiresAt: expiresAt.getTime() });
}
