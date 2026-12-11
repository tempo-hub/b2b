import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const routes = await prisma.route.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        fromCity: { select: { id: true, name: true, state: true } },
        toCity: { select: { id: true, name: true, state: true } },
        taxesTolls: true,
      },
    });

    return NextResponse.json({ routes }, { status: 200 });
  } catch (error) {
    console.error("GET /api/locations/routes error:", error);
    return NextResponse.json(
      { error: "Failed to fetch routes." },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const fromCityId =
      typeof body.fromCityId === "string" ? body.fromCityId.trim() : "";
    const toCityId =
      typeof body.toCityId === "string" ? body.toCityId.trim() : "";
    const distanceKm = Number(body.distanceKm);
    const durationMin = Number(body.durationMin);

    if (!fromCityId || !toCityId) {
      return NextResponse.json(
        { error: "Both origin city and destination city are required." },
        { status: 400 },
      );
    }

    if (fromCityId === toCityId) {
      return NextResponse.json(
        { error: "Origin city and destination city cannot be the same." },
        { status: 400 },
      );
    }

    if (Number.isNaN(distanceKm) || distanceKm <= 0) {
      return NextResponse.json(
        { error: "Distance (km) must be greater than 0." },
        { status: 400 },
      );
    }

    if (!Number.isInteger(durationMin) || durationMin <= 0) {
      return NextResponse.json(
        { error: "Duration (minutes) must be a positive whole number." },
        { status: 400 },
      );
    }

    // Prevent duplicate route pairs
    const existing = await prisma.route.findFirst({
      where: { fromCityId, toCityId },
    });
    if (existing) {
      return NextResponse.json(
        { error: "A route between these two cities already exists." },
        { status: 409 },
      );
    }

    const route = await prisma.route.create({
      data: {
        fromCityId,
        toCityId,
        distanceKm,
        durationMin,
      },
      include: {
        fromCity: { select: { id: true, name: true, state: true } },
        toCity: { select: { id: true, name: true, state: true } },
        taxesTolls: true,
      },
    });

    return NextResponse.json({ route }, { status: 201 });
  } catch (error) {
    console.error("POST /api/locations/routes error:", error);
    return NextResponse.json(
      { error: "Failed to create route." },
      { status: 500 },
    );
  }
}