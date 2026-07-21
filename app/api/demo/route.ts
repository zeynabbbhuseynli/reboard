import { NextResponse } from "next/server";
import { loadDemoSources, prioritizeWithAI, reconstructWithAI } from "@/lib/pipeline";
export async function POST(request:Request){ try{ const profile=await request.json(); const sources=await loadDemoSources(); const storylines=await reconstructWithAI(sources); const briefing=await prioritizeWithAI(storylines,profile); return NextResponse.json({sources,storylines,briefing,mode:process.env.OPENAI_API_KEY?"gpt-5.6":"deterministic fixture fallback"}); }catch(error){ return NextResponse.json({error:error instanceof Error?error.message:"Unable to create briefing"},{status:500}); } }

