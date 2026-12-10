import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME } from "@/lib/auth-constants";

const sessionDurationSeconds = 60 * 60 * 24 * 7;

function getSigningKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET must be set to use authentication.");
  }

  return new TextEncoder().encode(secret);
}

export function assertAuthConfigured() {
  getSigningKey();
}

export async function createSessionToken(userId: string, rememberMe = true) {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(rememberMe ? `${sessionDurationSeconds}s` : "1d")
    .sign(getSigningKey());
}

export async function createAdminSessionToken(
  email: string,
  rememberMe = true,
) {
  return new SignJWT({ admin: true })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(email)
    .setIssuedAt()
    .setExpirationTime(rememberMe ? `${sessionDurationSeconds}s` : "1d")
    .sign(getSigningKey());
}

export function setSessionCookie(
  response: NextResponse,
  token: string,
  rememberMe = true,
) {
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    ...(rememberMe ? { maxAge: sessionDurationSeconds } : {}),
  });
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

async function getSessionPayload() {
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    return null;
  }

  const key = getSigningKey();
  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: ["HS256"],
    });
    return payload;
  } catch {
    return null;
  }
}

export async function getSessionUserId() {
  const payload = await getSessionPayload();
  return payload && payload.admin !== true && typeof payload.sub === "string"
    ? payload.sub
    : null;
}

export async function getSessionAdminEmail() {
  const payload = await getSessionPayload();
  return payload?.admin === true && typeof payload.sub === "string"
    ? payload.sub
    : null;
}
