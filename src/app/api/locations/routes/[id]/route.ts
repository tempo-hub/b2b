import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await req.json();

    const updateData: Record<string, unknown> = {};

    if (typeof body.fromCityId === "string" && body.fromCityId.trim()) {
      updateData.fromCityId = body.fromCityId.trim();
    }
    if (typeof body.toCityId === "string" && body.toCityId.trim()) {
      updateData.toCityId = body.toCityId.trim();
    }
    if (body.distanceKm !== undefined) {
      const distanceKm = Number(body.distanceKm);
      if (Number.isNaN(distanceKm) || distanceKm <= 0) {
        return NextResponse.json(
          { error: "Distance (km) must be greater than 0." },
          { status: 400 },
        );
      }
      updateData.distanceKm = distanceKm;
    }
    if (body.durationMin !== undefined) {
      const durationMin = Number(body.durationMin);
      if (!Number.isInteger(durationMin) || durationMin <= 0) {
        return NextResponse.json(
          { error: "Duration (minutes) must be a positive whole number." },
          { status: 400 },
        );
      }
      updateData.durationMin = durationMin;
    }

    if (
      updateData.fromCityId &&
      updateData.toCityId &&
      updateData.fromCityId === updateData.toCityId
    ) {
      return NextResponse.json(
        { error: "Origin city and destination city cannot be the same." },
        { status: 400 },
      );
    }

    const route = await prisma.route.update({
      where: { id },
      data: updateData,
      include: {
        fromCity: { select: { id: true, name: true, state: true } },
        toCity: { select: { id: true, name: true, state: true } },
        taxesTolls: true,
      },
    });

    return NextResponse.json({ route }, { status: 200 });
  } catch (error: unknown) {
    const code =
      typeof error === "object" && error !== null && "code" in error
        ? (error as { code?: string }).code
        : undefined;

    if (code === "P2025") {
      return NextResponse.json({ error: "Route not found." }, { status: 404 });
    }

    console.error("PATCH /api/locations/routes/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update route." },
      { status: 500 },
    );
  }
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;

    await prisma.route.delete({ where: { id } });

    return NextResponse.json({ deleted: true, id }, { status: 200 });
  } catch (error: unknown) {
    const code =
      typeof error === "object" && error !== null && "code" in error
        ? (error as { code?: string }).code
        : undefined;

    if (code === "P2025") {
      return NextResponse.json({ error: "Route not found." }, { status: 404 });
    }

    console.error("DELETE /api/locations/routes/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete route." },
      { status: 500 },
    );
  }
}