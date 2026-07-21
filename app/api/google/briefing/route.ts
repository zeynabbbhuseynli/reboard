import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createGoogleClient, decryptGoogleSession, GOOGLE_SESSION_COOKIE } from "@/lib/google-auth";
import { GmailProvider, GoogleCalendarProvider } from "@/lib/providers";
import { prioritizeFixture, prioritizeWithAI, reconstructFixture, reconstructWithAI } from "@/lib/pipeline";
import type { Profile } from "@/lib/types";

function bufferedWindow(profile: Profile) {
  const start = new Date(profile.leaveStart);
  const end = new Date(profile.leaveEnd);
  start.setUTCDate(start.getUTCDate() - 3);
  end.setUTCDate(end.getUTCDate() + 3);
  return { start: start.toISOString(), end: end.toISOString() };
}

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const credentials = await decryptGoogleSession(cookieStore.get(GOOGLE_SESSION_COOKIE)?.value);
  if (!credentials) return NextResponse.json({ error: "Google connection required." }, { status: 401 });

  try {
    const profile = (await request.json()) as Profile;
    const { start, end } = bufferedWindow(profile);
    const auth = createGoogleClient();
    auth.setCredentials(credentials);
    const [emails, events] = await Promise.all([
      new GmailProvider(auth).list(start, end),
      new GoogleCalendarProvider(auth).list(start, end),
    ]);
    const sources = [...emails, ...events].sort((a, b) => a.date.localeCompare(b.date));
    if (!sources.length) return NextResponse.json({ error: "No Gmail or Calendar items were found in that leave window." }, { status: 404 });

    try {
      const storylines = await reconstructWithAI(sources);
      const briefing = await prioritizeWithAI(storylines, profile);
      return NextResponse.json({ sources, storylines, briefing, mode: process.env.OPENAI_API_KEY ? "gpt-5.6" : "fixture reasoning" });
    } catch {
      const storylines = reconstructFixture(sources);
      return NextResponse.json({ sources, storylines, briefing: prioritizeFixture(storylines, profile), mode: "safe fallback" });
    }
  } catch {
    return NextResponse.json({ error: "Reboard could not read the connected Google workspace." }, { status: 500 });
  }
}
