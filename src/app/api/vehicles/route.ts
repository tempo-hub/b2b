import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const activeOnly = searchParams.get("activeOnly") === "true";

    const vehicles = await prisma.vehicleType.findMany({
      where: activeOnly ? { isActive: true } : undefined,
      orderBy: [{ pricePerKm: "asc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({ vehicles }, { status: 200 });
  } catch (error) {
    console.error("GET /api/vehicles error:", error);
    return NextResponse.json(
      { error: "Failed to fetch vehicle types." },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const seats = Number(body.seats);
    const luggage = Number(body.luggage);
    const pricePerKm = Number(body.pricePerKm);

    if (!name) {
      return NextResponse.json(
        { error: "Vehicle category name is required (e.g. Hatchback, Sedan)." },
        { status: 400 },
      );
    }

    if (!Number.isInteger(seats) || seats <= 0) {
      return NextResponse.json(
        { error: "Seats must be a positive integer." },
        { status: 400 },
      );
    }

    if (!Number.isInteger(luggage) || luggage < 0) {
      return NextResponse.json(
        { error: "Luggage capacity must be 0 or greater." },
        { status: 400 },
      );
    }

    if (Number.isNaN(pricePerKm) || pricePerKm <= 0) {
      return NextResponse.json(
        { error: "Per-km rate must be greater than 0." },
        { status: 400 },
      );
    }

    const vehicle = await prisma.vehicleType.create({
      data: {
        name,
        modelsLabel:
          typeof body.modelsLabel === "string" ? body.modelsLabel.trim() : "",
        similarSuffix:
          typeof body.similarSuffix === "string" && body.similarSuffix.trim()
            ? body.similarSuffix.trim()
            : "or similar",
        subTitle:
          typeof body.subTitle === "string" ? body.subTitle.trim() : "",
        seats,
        luggage,
        isAc: typeof body.isAc === "boolean" ? body.isAc : true,
        image:
          typeof body.image === "string" && body.image.trim()
            ? body.image.trim()
            : null,
        rating:
          body.rating !== undefined && !Number.isNaN(Number(body.rating))
            ? Number(body.rating)
            : 4.5,
        ratingsCount:
          body.ratingsCount !== undefined &&
          !Number.isNaN(Number(body.ratingsCount))
            ? Math.round(Number(body.ratingsCount))
            : 0,
        recentBookingsText:
          typeof body.recentBookingsText === "string" &&
          body.recentBookingsText.trim()
            ? body.recentBookingsText.trim()
            : null,
        pricePerKm,
        isActive: typeof body.isActive === "boolean" ? body.isActive : true,
      },
    });

    return NextResponse.json({ vehicle }, { status: 201 });
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: string }).code === "P2002"
    ) {
      return NextResponse.json(
        { error: "A vehicle type with this name already exists." },
        { status: 409 },
      );
    }

    console.error("POST /api/vehicles error:", error);
    return NextResponse.json(
      { error: "Failed to create vehicle type." },
      { status: 500 },
    );
  }
}