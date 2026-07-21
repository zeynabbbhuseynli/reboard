import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  createGoogleClient,
  encryptGoogleSession,
  GOOGLE_SESSION_COOKIE,
  GOOGLE_STATE_COOKIE,
  googleSessionCookieOptions,
} from "@/lib/google-auth";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const state = requestUrl.searchParams.get("state");
  const cookieStore = await cookies();
  const expectedState = cookieStore.get(GOOGLE_STATE_COOKIE)?.value;
  const redirect = new URL("/app/connect", requestUrl.origin);

  if (!code || !state || !expectedState || state !== expectedState) {
    redirect.searchParams.set("error", "state");
    return NextResponse.redirect(redirect);
  }

  try {
    const client = createGoogleClient();
    const { tokens } = await client.getToken(code);
    const session = await encryptGoogleSession(tokens);
    const response = NextResponse.redirect(redirect);
    response.cookies.set(GOOGLE_SESSION_COOKIE, session, googleSessionCookieOptions());
    response.cookies.delete(GOOGLE_STATE_COOKIE);
    return response;
  } catch {
    redirect.searchParams.set("error", "token");
    return NextResponse.redirect(redirect);
  }
}
