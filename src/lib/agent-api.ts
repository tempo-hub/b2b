import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function requireAgentApiContext() {
  const userId = await getSessionUserId();
  if (!userId) {
    return {
      errorResponse: NextResponse.json(
        { error: "Sign in to access your agent account." },
        { status: 401 },
      ),
    };
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true, status: true },
  });
  if (!user || user.status !== "ACTIVE") {
    return {
      errorResponse: NextResponse.json(
        { error: "Your session is no longer active. Sign in again." },
        { status: 401 },
      ),
    };
  }
  if (user.role !== "AGENT") {
    return {
      errorResponse: NextResponse.json(
        { error: "This endpoint is only available to agent accounts." },
        { status: 403 },
      ),
    };
  }

  return { user };
}
