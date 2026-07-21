import { NextResponse } from "next/server";
export async function POST(request:Request){ const {storyline,name}=await request.json(); return NextResponse.json({draft:`Hi ${storyline.people?.[0]||"team"},\n\nThanks for the update. I’m back and have reviewed the change: ${storyline.changed}\n\nI’ll take the next step today and follow up if I uncover any blockers.\n\nBest,\n${name||"Your name"}`}); }

