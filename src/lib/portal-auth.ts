import { redirect } from "next/navigation";
import { getSessionUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { UserRole } from "@prisma/client";

export async function requirePortalUser(role: UserRole) {
  const userId = await getSessionUserId();
  if (!userId) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      companyName: true,
      role: true,
      status: true,
    },
  });

  if (!user || user.status !== "ACTIVE") {
    redirect("/login");
  }

  if (user.role !== role) {
    redirect(
      user.role === "ADMIN"
        ? "/admin"
        : user.role === "VENDOR"
          ? "/vendor"
          : "/dashboard",
    );
  }

  return user;
}
