import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { requireAgentApiContext } from "@/lib/agent-api";
import { prisma } from "@/lib/prisma";

const gstPattern = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

function settingKey(userId: string, field: "city" | "logo") {
  return `user:${userId}:${field}`;
}

function readSettingString(
  settings: { key: string; value: Prisma.JsonValue }[],
  key: string,
) {
  const setting = settings.find((item) => item.key === key);
  return typeof setting?.value === "string" ? setting.value : "";
}

export async function GET() {
  const context = await requireAgentApiContext();
  if ("errorResponse" in context) {
    return context.errorResponse;
  }

  const [user, settings] = await Promise.all([
    prisma.user.findUnique({
      where: { id: context.user.id },
      select: {
        firstName: true,
        lastName: true,
        email: true,
        mobile: true,
        companyName: true,
        address: true,
        gstNumber: true,
        panNumber: true,
      },
    }),
    prisma.setting.findMany({
      where: {
        key: {
          in: [
            settingKey(context.user.id, "city"),
            settingKey(context.user.id, "logo"),
          ],
        },
      },
      select: { key: true, value: true },
    }),
  ]);
  if (!user) {
    return NextResponse.json(
      { error: "Agent profile not found." },
      { status: 404 },
    );
  }

  const companyAddress = user.address ?? "";
  const city =
    readSettingString(settings, settingKey(context.user.id, "city")) ||
    companyAddress.split(",")[0]?.trim() ||
    "";

  return NextResponse.json({
    profile: {
      fullName: `${user.firstName} ${user.lastName}`.trim(),
      email: user.email,
      mobile: /^\d{10}$/.test(user.mobile)
        ? `+91 ${user.mobile}`
        : user.mobile,
      companyName: user.companyName,
      companyAddress,
      city,
      gstNumber: user.gstNumber ?? "",
      panNumber: user.panNumber,
      logoDataUrl: readSettingString(settings, settingKey(context.user.id, "logo")) || null,
    },
  });
}

export async function PATCH(request: Request) {
  const context = await requireAgentApiContext();
  if ("errorResponse" in context) {
    return context.errorResponse;
  }

  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { error: "Invalid profile details." },
      { status: 400 },
    );
  }

  const data = body as Record<string, unknown>;
  const fullName =
    typeof data.fullName === "string" ? data.fullName.trim() : "";
  const gstNumber =
    typeof data.gstNumber === "string"
      ? data.gstNumber.trim().toUpperCase()
      : "";
  const logoDataUrl = data.logoDataUrl;

  if (!fullName || fullName.length > 120) {
    return NextResponse.json(
      { error: "Enter a valid full name." },
      { status: 400 },
    );
  }
  if (gstNumber && !gstPattern.test(gstNumber)) {
    return NextResponse.json(
      { error: "Enter a valid 15-character GSTIN or leave it blank." },
      { status: 400 },
    );
  }
  if (logoDataUrl !== undefined && logoDataUrl !== null) {
    if (typeof logoDataUrl !== "string") {
      return NextResponse.json(
        { error: "Invalid company logo." },
        { status: 400 },
      );
    }

    const match =
      /^data:image\/(?:png|jpeg|webp|gif);base64,([A-Za-z0-9+/]+={0,2})$/.exec(
        logoDataUrl,
      );
    if (!match || Buffer.byteLength(match[1], "base64") > 1024 * 1024) {
      return NextResponse.json(
        { error: "Logo must be a supported image no larger than 1 MB." },
        { status: 400 },
      );
    }
  }

  const [firstName, ...lastNameParts] = fullName.split(/\s+/);
  const lastName = lastNameParts.join(" ");

  await prisma.$transaction(async (transaction) => {
    await transaction.user.update({
      where: { id: context.user.id },
      data: { firstName, lastName, gstNumber: gstNumber || null },
    });

    if (typeof logoDataUrl === "string") {
      await transaction.setting.upsert({
        where: { key: settingKey(context.user.id, "logo") },
        create: {
          key: settingKey(context.user.id, "logo"),
          value: logoDataUrl,
          updatedBy: context.user.id,
        },
        update: { value: logoDataUrl, updatedBy: context.user.id },
      });
    }
  });

  return NextResponse.json({ success: true });
}
