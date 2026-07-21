"use client";

import { useEffect, useState } from "react";
import type { Briefing, Profile, Source, Storyline } from "@/lib/types";

type Result = { sources: Source[]; storylines: Storyline[]; briefing: Briefing; mode: string };
const initial: Profile = { firstName: "", role: "", team: "", responsibilities: "", projects: "", leaveStart: "", leaveEnd: "" };

export default function GoogleConnect() {
  const [connected, setConnected] = useState<boolean | null>(null);
  const [profile, setProfile] = useState(initial);
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => { fetch("/api/auth/google/status").then((response) => response.json()).then((data) => setConnected(data.connected)); }, []);

  async function reconstruct() {
    setLoading(true); setError("");
    const response = await fetch("/api/google/briefing", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(profile) });
    const data = await response.json();
    if (!response.ok) setError(data.error ?? "Unable to create briefing."); else setResult(data);
    setLoading(false);
  }

  if (connected === null) return <main className="shell processing"><div className="spinner"/><p>Checking your secure connection…</p></main>;
  if (!connected) return <main className="shell section"><span className="eyebrow">Read-only Google connection</span><h1 className="serif" style={{fontSize:58}}>Bring Gmail and Calendar into one story.</h1><p className="lead">Reboard reads only the leave window you choose, plus a three-day context buffer. It never sends email or modifies calendar events.</p><div className="card" style={{maxWidth:650,marginTop:32}}><h3>Connect your workspace</h3><p>Google will ask for read-only Gmail and Calendar permissions. Tokens remain encrypted in an HTTP-only server session.</p><a className="button blue" href="/api/auth/google/start">Connect Google</a></div></main>;
  if (result) return <main className="shell briefing"><span className="day">Google connected · {result.mode}</span><h1 className="serif" style={{fontSize:54}}>Your live return briefing</h1><p className="lead">{result.sources.filter(item=>item.kind==="email").length} emails and {result.sources.filter(item=>item.kind==="calendar").length} calendar events analyzed.</p><div className="columns"><div className="stack"><h2 className="serif">What changed</h2>{result.storylines.filter(item=>item.type!=="noise").map(item=><article className="card" key={item.id}><span className="tag">{item.type.replaceAll("_"," ")}</span><h3>{item.headline}</h3><p>{item.summary}</p><p className="why"><strong>Why it matters:</strong> {item.whyItMatters}</p><small>{item.evidenceSourceIds.length} sources · {Math.round(item.confidence*100)}% confidence</small></article>)}</div><aside className="stack"><h2 className="serif">Your priorities</h2>{result.briefing.priorities.map((item,index)=><div className="card priority" key={item.id}><div className="num">{index+1}</div><div><h3>{item.task}</h3><p>{item.reason}</p><small>{item.urgency.replace("_"," ")} · {item.effort}</small></div></div>)}</aside></div></main>;

  return <main className="shell section"><span className="eyebrow">Google connected · read-only</span><h1 className="serif" style={{fontSize:58}}>Reconstruct your time away.</h1><p className="lead">Choose your leave window and tell Reboard what your role is responsible for.</p><div className="demo" style={{marginTop:32}}><div className="formgrid">{[["firstName","First name"],["role","Role"],["team","Team or function"],["projects","Important projects"],["leaveStart","Leave start"],["leaveEnd","Return date"]].map(([key,label])=><div className="field" key={key}><label>{label}</label><input required type={key.includes("leave")?"date":"text"} value={profile[key as keyof Profile]} onChange={(event)=>setProfile({...profile,[key]:event.target.value})}/></div>)}<div className="field wide"><label>Current responsibilities</label><textarea value={profile.responsibilities} onChange={(event)=>setProfile({...profile,responsibilities:event.target.value})}/></div></div>{error&&<div className="answer">{error}</div>}<div className="actions"><button className="button blue" disabled={loading||!profile.leaveStart||!profile.leaveEnd} onClick={reconstruct}>{loading?"Reading your workspace…":"Create live briefing"}</button><form action="/api/auth/google/disconnect" method="post"><button className="button secondary" type="submit">Disconnect Google</button></form></div></div></main>;
}
