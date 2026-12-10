import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import {
  assertAuthConfigured,
  createAdminSessionToken,
  createSessionToken,
  setSessionCookie,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  assertAuthConfigured();
  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid login details." }, { status: 400 });
  }

  const data = body as Record<string, unknown>;
  const email =
    typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
  const password = typeof data.password === "string" ? data.password : "";
  const rememberMe = data.rememberMe === true;
  const adminLogin = data.adminLogin === true;

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length === 0) {
    return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
  }

  if (adminLogin) {
    const admin = await prisma.adminLogin.findUnique({
      where: { email },
      select: { email: true, passwordHash: true },
    });
    if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const response = NextResponse.json({
      user: { email: admin.email },
      redirectTo: "/admin",
    });
    setSessionCookie(
      response,
      await createAdminSessionToken(admin.email, rememberMe),
      rememberMe,
    );
    return response;
  }

  const user = await prisma.user.findFirst({
    where: { email, role: "AGENT" },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      passwordHash: true,
      status: true,
    },
  });
  if (
    !user ||
    user.status !== "ACTIVE" ||
    !(await bcrypt.compare(password, user.passwordHash))
  ) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const response = NextResponse.json({
    user: {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
    },
    redirectTo: "/dashboard",
  });
  setSessionCookie(
    response,
    await createSessionToken(user.id, rememberMe),
    rememberMe,
  );
  return response;
}
