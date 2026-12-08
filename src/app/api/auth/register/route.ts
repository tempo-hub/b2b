import { Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { assertAuthConfigured, createSessionToken, setSessionCookie } from "@/lib/auth";
import { normalizeIndianMobile } from "@/lib/otp";
import { prisma } from "@/lib/prisma";

class ContactVerificationError extends Error {}

function readString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  assertAuthConfigured();
  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid registration details." }, { status: 400 });
  }

  const data = body as Record<string, unknown>;
  const firstName = readString(data.firstName);
  const lastName = readString(data.lastName);
  const email = readString(data.email).toLowerCase();
  const mobile = normalizeIndianMobile(readString(data.mobile)) ?? "";
  const companyName = readString(data.companyName);
  const gstNumber = readString(data.gstNumber).toUpperCase() || null;
  const panNumber = readString(data.panNumber).toUpperCase();
  const panHolderName = readString(data.panHolderName);
  const password = typeof data.password === "string" ? data.password : "";

  const validationErrors: string[] = [];
  if (!firstName || !lastName) validationErrors.push("Enter your first and last name.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) validationErrors.push("Enter a valid email address.");
  if (!/^\d{10}$/.test(mobile)) validationErrors.push("Enter a valid 10-digit mobile number.");
  if (!companyName) validationErrors.push("Enter your company name.");
  if (
    gstNumber !== null &&
    !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(gstNumber)
  ) {
    validationErrors.push("Enter a valid 15-character GSTIN or leave it blank.");
  }
  if (!/^[A-Z]{5}\d{4}[A-Z]$/.test(panNumber)) validationErrors.push("Enter a valid PAN number.");
  if (!panHolderName) validationErrors.push("Enter the name shown on the PAN card.");
  if (password.length < 8) validationErrors.push("Password must contain at least 8 characters.");
  if (data.acceptTerms !== true) validationErrors.push("Accept the partner terms to continue.");

  if (validationErrors.length > 0) {
    return NextResponse.json(
      { error: validationErrors.join(" ") },
      { status: 400 },
    );
  }

  const existingUser = await prisma.user.findFirst({
    where: { OR: [{ email }, { mobile }] },
    select: { id: true },
  });
  if (existingUser) {
    return NextResponse.json(
      { error: "An account with this email or mobile number already exists." },
      { status: 409 },
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);
  try {
    const user = await prisma.$transaction(async (transaction) => {
      const verifiedAfter = new Date(Date.now() - 24 * 60 * 60_000);
      const [emailChallenge, mobileChallenge] = await Promise.all([
        transaction.otpChallenge.findUnique({
          where: {
            channel_destination: { channel: "EMAIL", destination: email },
          },
          select: { verifiedAt: true },
        }),
        transaction.otpChallenge.findUnique({
          where: {
            channel_destination: { channel: "MOBILE", destination: mobile },
          },
          select: { verifiedAt: true },
        }),
      ]);

      if (
        !emailChallenge?.verifiedAt ||
        emailChallenge.verifiedAt < verifiedAfter ||
        !mobileChallenge?.verifiedAt ||
        mobileChallenge.verifiedAt < verifiedAfter
      ) {
        throw new ContactVerificationError(
          "Verify your email address and mobile number before registering.",
        );
      }

      const createdUser = await transaction.user.create({
        data: {
          firstName,
          lastName,
          email,
          mobile,
          companyName,
          gstNumber,
          panNumber,
          panHolderName,
          passwordHash,
        },
        select: { id: true, firstName: true, lastName: true, email: true },
      });

      await transaction.wallet.create({
        data: { userId: createdUser.id },
      });

      await transaction.otpChallenge.deleteMany({
        where: {
          OR: [
            { channel: "EMAIL", destination: email },
            { channel: "MOBILE", destination: mobile },
          ],
        },
      });

      return createdUser;
    });

    const response = NextResponse.json({ user }, { status: 201 });
    setSessionCookie(response, await createSessionToken(user.id));
    return response;
  } catch (error) {
    if (error instanceof ContactVerificationError) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json(
        { error: "An account with this email or mobile number already exists." },
        { status: 409 },
      );
    }

    throw error;
  }
}
