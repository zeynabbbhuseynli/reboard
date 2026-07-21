import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { decryptGoogleSession, GOOGLE_SESSION_COOKIE } from "@/lib/google-auth";

export async function GET() {
  const cookieStore = await cookies();
  const credentials = await decryptGoogleSession(cookieStore.get(GOOGLE_SESSION_COOKIE)?.value);
  return NextResponse.json({ connected: Boolean(credentials) });
}
