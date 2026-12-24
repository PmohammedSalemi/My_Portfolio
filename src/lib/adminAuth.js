import crypto from "crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "ms_admin_session";
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

function getAdminPassword() {
  return process.env.ADMIN_PASSWORD || "Mohammed@2026";
}

function getSessionSecret() {
  // Always prefer explicit ADMIN_SESSION_SECRET from .env.local; fallback derives from password
  return (
    process.env.ADMIN_SESSION_SECRET ||
    crypto.createHash("sha256").update(`ms-portfolio:${getAdminPassword()}`).digest("hex")
  );
}

function sha256(value) {
  return crypto.createHash("sha256").update(String(value)).digest();
}

export function verifyPassword(inputPassword) {
  if (typeof inputPassword !== "string" || !inputPassword.length) return false;
  const expected = sha256(getAdminPassword());
  const actual = sha256(inputPassword);
  return crypto.timingSafeEqual(expected, actual);
}

function signPayload(payloadB64) {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(payloadB64)
    .digest("base64url");
}

export function createSessionToken() {
  const payload = {
    role: "admin",
    iat: Date.now(),
    exp: Date.now() + SESSION_TTL_MS,
    nonce: crypto.randomBytes(12).toString("hex"),
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payloadB64, sig] = parts;
  if (!payloadB64 || !sig) return false;

  const expectedSig = signPayload(payloadB64);
  const expectedBuf = Buffer.from(expectedSig);
  const actualBuf = Buffer.from(sig);
  if (expectedBuf.length !== actualBuf.length) return false;
  if (!crypto.timingSafeEqual(expectedBuf, actualBuf)) return false;

  try {
    const payload = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
    if (payload.role !== "admin") return false;
    if (typeof payload.exp !== "number" || Date.now() > payload.exp) return false;
    return true;
  } catch {
    return false;
  }
}

export async function isAuthenticatedRequest() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function isSecureRequest(request) {
  const proto = request.headers.get("x-forwarded-proto");
  if (proto) return proto.split(",")[0].trim() === "https";
  return request.url.startsWith("https://");
}
