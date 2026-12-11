import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const activeOnly = searchParams.get("activeOnly") === "true";

    const cities = await prisma.city.findMany({
      where: activeOnly ? { isActive: true } : undefined,
      orderBy: [{ name: "asc" }, { state: "asc" }],
      include: {
        _count: {
          select: { routesFrom: true, routesTo: true },
        },
      },
    });

    return NextResponse.json({ cities }, { status: 200 });
  } catch (error) {
    console.error("GET /api/locations/cities error:", error);
    return NextResponse.json(
      { error: "Failed to fetch cities." },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const state = typeof body.state === "string" ? body.state.trim() : "";

    if (!name || !state) {
      return NextResponse.json(
        { error: "City name and state are required." },
        { status: 400 },
      );
    }

    const lat =
      body.lat !== "" && body.lat !== null && body.lat !== undefined
        ? Number(body.lat)
        : null;
    const lng =
      body.lng !== "" && body.lng !== null && body.lng !== undefined
        ? Number(body.lng)
        : null;

    if ((lat !== null && Number.isNaN(lat)) || (lng !== null && Number.isNaN(lng))) {
      return NextResponse.json(
        { error: "Latitude and longitude must be valid numbers." },
        { status: 400 },
      );
    }

    const city = await prisma.city.create({
      data: {
        name,
        state,
        lat,
        lng,
        isActive: typeof body.isActive === "boolean" ? body.isActive : true,
      },
      include: {
        _count: {
          select: { routesFrom: true, routesTo: true },
        },
      },
    });

    return NextResponse.json({ city }, { status: 201 });
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: string }).code === "P2002"
    ) {
      return NextResponse.json(
        { error: "This city and state combination already exists." },
        { status: 409 },
      );
    }

    console.error("POST /api/locations/cities error:", error);
    return NextResponse.json(
      { error: "Failed to create city." },
      { status: 500 },
    );
  }
}