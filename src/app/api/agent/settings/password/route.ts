import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { requireAgentApiContext } from "@/lib/agent-api";
import { prisma } from "@/lib/prisma";

export async function PATCH(request: Request) {
  const context = await requireAgentApiContext();
  if ("errorResponse" in context) {
    return context.errorResponse;
  }

  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { error: "Invalid password details." },
      { status: 400 },
    );
  }
  const data = body as Record<string, unknown>;
  const currentPassword =
    typeof data.currentPassword === "string" ? data.currentPassword : "";
  const newPassword =
    typeof data.newPassword === "string" ? data.newPassword : "";
  if (!currentPassword || newPassword.length < 8 || newPassword.length > 128) {
    return NextResponse.json(
      { error: "New password must contain 8 to 128 characters." },
      { status: 400 },
    );
  }

  const user = await prisma.user.findUnique({
    where: { id: context.user.id },
    select: { passwordHash: true },
  });
  if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
    return NextResponse.json(
      { error: "Current password is incorrect." },
      { status: 401 },
    );
  }
  if (await bcrypt.compare(newPassword, user.passwordHash)) {
    return NextResponse.json(
      { error: "Choose a new password different from your current password." },
      { status: 400 },
    );
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({
    where: { id: context.user.id },
    data: { passwordHash },
  });

  return NextResponse.json({ success: true });
}
