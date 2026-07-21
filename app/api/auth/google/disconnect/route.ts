import { NextResponse } from "next/server";
import { GOOGLE_SESSION_COOKIE } from "@/lib/google-auth";

export async function POST(request: Request) {
  const response = NextResponse.redirect(new URL("/app/connect", request.url), 303);
  response.cookies.delete(GOOGLE_SESSION_COOKIE);
  return response;
}
