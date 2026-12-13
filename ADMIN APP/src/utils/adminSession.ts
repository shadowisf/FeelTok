// server-only: checks the admin sign-in and signs the session cookie.
// The service account never leaves the server.

import { createHmac, timingSafeEqual } from "crypto";

export const SESSION_COOKIE = "feeltok_admin";
const SESSION_SECONDS = 8 * 60 * 60;

function readServiceAccount() {
  return require("../../serviceAccount.json");
}

function sign(value: string) {
  const { private_key } = readServiceAccount();

  return createHmac("sha256", private_key).update(value).digest("hex");
}

function safeEqual(a: string, b: string) {
  const bufferA = Buffer.from(a);
  const bufferB = Buffer.from(b);

  return bufferA.length === bufferB.length && timingSafeEqual(bufferA, bufferB);
}

// compares the sign-in form with the service account
export function checkCredentials(clientEmail: unknown, privateKeyID: unknown) {
  const { client_email, private_key_id } = readServiceAccount();

  return (
    typeof clientEmail === "string" &&
    typeof privateKeyID === "string" &&
    safeEqual(clientEmail, client_email) &&
    safeEqual(privateKeyID, private_key_id)
  );
}

// cookie value is "<expiry>.<signature>"
export function isValidSession(value: string | undefined) {
  if (!value) return false;

  const [expires, signature] = value.split(".");

  if (!expires || !signature || Number(expires) < Date.now()) return false;

  return safeEqual(signature, sign(expires));
}

export function isSignedIn(req: Request) {
  const cookie = (req.headers.get("cookie") ?? "")
    .split(/;\s*/)
    .find((part) => part.startsWith(`${SESSION_COOKIE}=`));

  return isValidSession(cookie?.slice(SESSION_COOKIE.length + 1));
}

function cookieAttributes(req: Request) {
  const isHttps =
    new URL(req.url).protocol === "https:" ||
    req.headers.get("x-forwarded-proto") === "https";

  return `Path=/; HttpOnly; SameSite=Strict${isHttps ? "; Secure" : ""}`;
}

export function createSessionCookie(req: Request) {
  const expires = String(Date.now() + SESSION_SECONDS * 1000);

  return `${SESSION_COOKIE}=${expires}.${sign(expires)}; Max-Age=${SESSION_SECONDS}; ${cookieAttributes(req)}`;
}

export function clearSessionCookie(req: Request) {
  return `${SESSION_COOKIE}=; Max-Age=0; ${cookieAttributes(req)}`;
}

export function unauthorized() {
  return new Response(JSON.stringify({ message: "Not signed in" }), {
    status: 401,
  });
}
