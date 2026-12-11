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

    if (typeof body.name === "string" && body.name.trim()) {
      updateData.name = body.name.trim();
    }
    if (typeof body.state === "string" && body.state.trim()) {
      updateData.state = body.state.trim();
    }
    if (body.lat !== undefined) {
      if (body.lat === "" || body.lat === null) {
        updateData.lat = null;
      } else {
        const parsed = Number(body.lat);
        if (Number.isNaN(parsed)) {
          return NextResponse.json(
            { error: "Latitude must be a valid number." },
            { status: 400 },
          );
        }
        updateData.lat = parsed;
      }
    }
    if (body.lng !== undefined) {
      if (body.lng === "" || body.lng === null) {
        updateData.lng = null;
      } else {
        const parsed = Number(body.lng);
        if (Number.isNaN(parsed)) {
          return NextResponse.json(
            { error: "Longitude must be a valid number." },
            { status: 400 },
          );
        }
        updateData.lng = parsed;
      }
    }
    if (typeof body.isActive === "boolean") {
      updateData.isActive = body.isActive;
    }

    const city = await prisma.city.update({
      where: { id },
      data: updateData,
      include: {
        _count: {
          select: { routesFrom: true, routesTo: true },
        },
      },
    });

    return NextResponse.json({ city }, { status: 200 });
  } catch (error: unknown) {
    const code =
      typeof error === "object" && error !== null && "code" in error
        ? (error as { code?: string }).code
        : undefined;

    if (code === "P2025") {
      return NextResponse.json({ error: "City not found." }, { status: 404 });
    }
    if (code === "P2002") {
      return NextResponse.json(
        { error: "Another city record already uses this name and state." },
        { status: 409 },
      );
    }

    console.error("PATCH /api/locations/cities/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update city." },
      { status: 500 },
    );
  }
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;

    const existing = await prisma.city.findUnique({
      where: { id },
      include: {
        _count: {
          select: { routesFrom: true, routesTo: true },
        },
      },
    });

    if (!existing) {
      return NextResponse.json({ error: "City not found." }, { status: 404 });
    }

    const linkedRoutes =
      existing._count.routesFrom + existing._count.routesTo;
    if (linkedRoutes > 0) {
      return NextResponse.json(
        {
          error: `Cannot delete "${existing.name}" because ${linkedRoutes} route(s) still reference it. Delete those routes first or mark the city Inactive.`,
        },
        { status: 409 },
      );
    }

    await prisma.city.delete({ where: { id } });

    return NextResponse.json({ deleted: true, id }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/locations/cities/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete city." },
      { status: 500 },
    );
  }
}