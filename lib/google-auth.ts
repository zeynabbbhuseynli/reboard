import { createHash, randomBytes } from "node:crypto";
import { EncryptJWT, jwtDecrypt } from "jose";
import { google } from "googleapis";
import type { Credentials } from "google-auth-library";

export const GOOGLE_SESSION_COOKIE = "reboard_google_session";
export const GOOGLE_STATE_COOKIE = "reboard_google_state";
export const GOOGLE_SCOPES = [
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/calendar.events.readonly",
];

function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not configured.`);
  return value;
}

function sessionKey() {
  return createHash("sha256").update(required("SESSION_SECRET")).digest();
}

export function createGoogleClient() {
  return new google.auth.OAuth2(
    required("GOOGLE_CLIENT_ID"),
    required("GOOGLE_CLIENT_SECRET"),
    required("GOOGLE_REDIRECT_URI"),
  );
}

export function createOAuthState() {
  return randomBytes(32).toString("base64url");
}

export async function encryptGoogleSession(credentials: Credentials) {
  return new EncryptJWT({ credentials })
    .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .encrypt(sessionKey());
}

export async function decryptGoogleSession(token?: string) {
  if (!token) return null;
  try {
    const { payload } = await jwtDecrypt(token, sessionKey());
    return payload.credentials as Credentials;
  } catch {
    return null;
  }
}

export function googleSessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  };
}
