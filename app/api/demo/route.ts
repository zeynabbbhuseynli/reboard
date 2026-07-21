import { NextResponse } from "next/server";
import {
  loadDemoSources,
  prioritizeFixture,
  prioritizeWithAI,
  reconstructFixture,
  reconstructWithAI,
} from "@/lib/pipeline";
import type { Profile } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const profile = (await request.json()) as Profile;
    const sources = await loadDemoSources();

    if (!process.env.OPENAI_API_KEY) {
      const storylines = reconstructFixture(sources);
      return NextResponse.json({
        sources,
        storylines,
        briefing: prioritizeFixture(storylines, profile),
        mode: "deterministic fixture fallback",
      });
    }

    try {
      const storylines = await reconstructWithAI(sources);
      const briefing = await prioritizeWithAI(storylines, profile);
      return NextResponse.json({ sources, storylines, briefing, mode: "gpt-5.6" });
    } catch {
      const storylines = reconstructFixture(sources);
      return NextResponse.json({
        sources,
        storylines,
        briefing: prioritizeFixture(storylines, profile),
        mode: "fixture fallback",
        notice: "The AI service was unavailable, so Reboard loaded the reliable demo briefing.",
      });
    }
  } catch {
    return NextResponse.json(
      { error: "Unable to create the return briefing." },
      { status: 500 },
    );
  }
}
