import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, isSecureRequest } from "@/lib/adminAuth";

export async function POST(request) {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureRequest(request),
    path: "/",
    maxAge: 0,
  });
  return response;
}
