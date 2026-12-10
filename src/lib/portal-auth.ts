import { redirect } from "next/navigation";
import { getSessionAdminEmail, getSessionUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { UserRole } from "@prisma/client";

type PortalRole = "ADMIN" | UserRole;

export async function requirePortalUser(role: PortalRole) {
  if (role === "ADMIN") {
    const email = await getSessionAdminEmail();
    if (!email) {
      redirect("/admin-login");
    }

    const admin = await prisma.adminLogin.findUnique({
      where: { email },
      select: { email: true },
    });
    if (!admin) {
      redirect("/admin-login");
    }

    return {
      id: admin.email,
      firstName: "Admin",
      lastName: "",
      email: admin.email,
      companyName: "Admin",
      role: "ADMIN" as const,
      status: "ACTIVE" as const,
    };
  }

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
    redirect("/dashboard");
  }

  return user;
}
