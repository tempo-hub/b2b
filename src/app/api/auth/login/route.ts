import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { assertAuthConfigured, createSessionToken, setSessionCookie } from "@/lib/auth";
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

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length === 0) {
    return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      passwordHash: true,
      role: true,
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

  const redirectTo =
    user.role === "ADMIN"
      ? "/admin"
      : user.role === "VENDOR"
        ? "/vendor"
        : "/dashboard";
  const response = NextResponse.json({
    user: {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
    },
    redirectTo,
  });
  setSessionCookie(
    response,
    await createSessionToken(user.id, rememberMe),
    rememberMe,
  );
  return response;
}
