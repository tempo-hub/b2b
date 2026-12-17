import { NextRequest, NextResponse } from "next/server";
import { requirePortalUser } from "@/lib/portal-auth";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(req: NextRequest, context: RouteContext) {
  try {
    // Ensure only logged-in ADMIN users can access
    const admin = await requirePortalUser("ADMIN");
    const { id } = await context.params;
    const body = await req.json();

    const status = body.status === "BLOCKED" ? "BLOCKED" : "ACTIVE";
    const reason = typeof body.reason === "string" && body.reason.trim()
      ? body.reason.trim()
      : `Administrative action by ${admin.firstName}`;

    const targetUser = await prisma.user.findUnique({
      where: { id },
    });

    if (!targetUser) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    if (targetUser.id === admin.id) {
      return NextResponse.json(
        { error: "You cannot block your own admin account." },
        { status: 400 }
      );
    }

    const updatedUser = await prisma.$transaction(async (tx) => {
      const u = await tx.user.update({
        where: { id },
        data: {
          status: status as any, // "BLOCKED" or "ACTIVE" based on your UserStatus enum
        },
      });

      // Log the administrative action in AuditLog
      await tx.auditLog.create({
        data: {
          actorId: admin.id,
          action: status === "BLOCKED" ? "BLOCK_USER" : "UNBLOCK_USER",
          entity: "User",
          entityId: id,
         meta: {
            reason,
            userEmail: targetUser.email,
            previousStatus: targetUser.status,
            newStatus: status,
          },
        },
      });

      return u;
    });

    return NextResponse.json({
      success: true,
      user: {
        id: updatedUser.id,
        status: updatedUser.status,
      },
    }, { status: 200 });
  } catch (error) {
    console.error("POST /api/users/[id]/status error:", error);
    return NextResponse.json(
      { error: "Failed to update user status." },
      { status: 500 }
    );
  }
}