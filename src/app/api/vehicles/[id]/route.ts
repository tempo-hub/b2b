import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const vehicle = await prisma.vehicleType.findUnique({ where: { id } });

    if (!vehicle) {
      return NextResponse.json(
        { error: "Vehicle type not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({ vehicle }, { status: 200 });
  } catch (error) {
    console.error("GET /api/vehicles/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to fetch vehicle type." },
      { status: 500 },
    );
  }
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await req.json();

    const updateData: Record<string, unknown> = {};

    if (typeof body.name === "string" && body.name.trim()) {
      updateData.name = body.name.trim();
    }
    if (typeof body.modelsLabel === "string") {
      updateData.modelsLabel = body.modelsLabel.trim();
    }
    if (typeof body.similarSuffix === "string") {
      updateData.similarSuffix = body.similarSuffix.trim() || "or similar";
    }
    if (typeof body.subTitle === "string") {
      updateData.subTitle = body.subTitle.trim();
    }
    if (body.seats !== undefined) {
      const seats = Number(body.seats);
      if (!Number.isInteger(seats) || seats <= 0) {
        return NextResponse.json(
          { error: "Seats must be a positive integer." },
          { status: 400 },
        );
      }
      updateData.seats = seats;
    }
    if (body.luggage !== undefined) {
      const luggage = Number(body.luggage);
      if (!Number.isInteger(luggage) || luggage < 0) {
        return NextResponse.json(
          { error: "Luggage must be 0 or greater." },
          { status: 400 },
        );
      }
      updateData.luggage = luggage;
    }
    if (typeof body.isAc === "boolean") {
      updateData.isAc = body.isAc;
    }
    if (body.image !== undefined) {
      updateData.image =
        typeof body.image === "string" && body.image.trim()
          ? body.image.trim()
          : null;
    }
    if (body.rating !== undefined && !Number.isNaN(Number(body.rating))) {
      updateData.rating = Number(body.rating);
    }
    if (
      body.ratingsCount !== undefined &&
      !Number.isNaN(Number(body.ratingsCount))
    ) {
      updateData.ratingsCount = Math.round(Number(body.ratingsCount));
    }
    if (body.recentBookingsText !== undefined) {
      updateData.recentBookingsText =
        typeof body.recentBookingsText === "string" &&
        body.recentBookingsText.trim()
          ? body.recentBookingsText.trim()
          : null;
    }
    if (body.pricePerKm !== undefined) {
      const pricePerKm = Number(body.pricePerKm);
      if (Number.isNaN(pricePerKm) || pricePerKm <= 0) {
        return NextResponse.json(
          { error: "Per-km rate must be greater than 0." },
          { status: 400 },
        );
      }
      updateData.pricePerKm = pricePerKm;
    }
    if (typeof body.isActive === "boolean") {
      updateData.isActive = body.isActive;
    }

    const vehicle = await prisma.vehicleType.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ vehicle }, { status: 200 });
  } catch (error: unknown) {
    const code =
      typeof error === "object" && error !== null && "code" in error
        ? (error as { code?: string }).code
        : undefined;

    if (code === "P2025") {
      return NextResponse.json(
        { error: "Vehicle type not found." },
        { status: 404 },
      );
    }
    if (code === "P2002") {
      return NextResponse.json(
        { error: "Another vehicle type already uses this name." },
        { status: 409 },
      );
    }

    console.error("PATCH /api/vehicles/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update vehicle type." },
      { status: 500 },
    );
  }
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;

    const existing = await prisma.vehicleType.findUnique({
      where: { id },
      include: { _count: { select: { bookings: true } } },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Vehicle type not found." },
        { status: 404 },
      );
    }

    if (existing._count.bookings > 0) {
      return NextResponse.json(
        {
          error: `Cannot delete "${existing.name}" because it has ${existing._count.bookings} linked booking(s). Set isActive to false instead.`,
        },
        { status: 409 },
      );
    }

    await prisma.vehicleType.delete({ where: { id } });

    return NextResponse.json({ deleted: true, id }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/vehicles/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete vehicle type." },
      { status: 500 },
    );
  }
}