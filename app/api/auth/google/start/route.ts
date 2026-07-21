import { NextResponse } from "next/server";
import {
  createGoogleClient,
  createOAuthState,
  GOOGLE_SCOPES,
  GOOGLE_STATE_COOKIE,
} from "@/lib/google-auth";

export async function GET() {
  try {
    const state = createOAuthState();
    const url = createGoogleClient().generateAuthUrl({
      access_type: "offline",
      include_granted_scopes: true,
      prompt: "consent",
      scope: GOOGLE_SCOPES,
      state,
    });
    const response = NextResponse.redirect(url);
    response.cookies.set(GOOGLE_STATE_COOKIE, state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 600,
    });
    return response;
  } catch {
    return NextResponse.redirect(new URL("/app/connect?error=config", process.env.GOOGLE_REDIRECT_URI ?? "http://localhost:3000"));
  }
}
