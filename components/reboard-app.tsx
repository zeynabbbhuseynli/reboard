"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Briefing, Profile, Source, Storyline } from "@/lib/types";
type Result={sources:Source[];storylines:Storyline[];briefing:Briefing;mode:string};
const initial:Profile={firstName:"Alex",role:"Product Manager",team:"Product",responsibilities:"Launch strategy, executive communication, vendor reviews",projects:"Atlas, Analytics, Nimbus",leaveStart:"2026-07-06",leaveEnd:"2026-07-20"};
export default function ReboardApp({startDemo=false}:{startDemo?:boolean}){const [profile,setProfile]=useState(initial);const [stage,setStage]=useState(startDemo?"onboarding":"landing");const [result,setResult]=useState<Result|null>(null);const [open,setOpen]=useState<string|null>(null);const [question,setQuestion]=useState("What deadlines moved?");const [answer,setAnswer]=useState<{answer:string;citations:string[]}|null>(null);const [draft,setDraft]=useState("");const run=async()=>{setStage("processing");const response=await fetch("/api/demo",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(profile)});setResult(await response.json());setTimeout(()=>setStage("briefing"),650)};const ask=async()=>{if(!result)return;const response=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question,storylines:result.storylines})});setAnswer(await response.json())};const makeDraft=async(storyline:Storyline)=>{const response=await fetch("/api/draft-reply",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({storyline,name:profile.firstName})});const data=await response.json();setDraft(data.draft)};
if(stage==="processing")return <main className="shell processing">
<div className="spinner"/>
<h1 className="serif">Reconstructing your time away…</h1>
<p>Connecting decisions, deadlines, ownership, meetings, and role impact.</p>
</main>;
if(stage==="onboarding")return <main className="shell section">
<span className="eyebrow">Demo workspace · no sign-in required</span>
<h1 className="serif" style={{fontSize:58,marginBottom:8}}>Tell Reboard what matters to you.</h1>
<p className="lead">Your role is part of the reasoning. It helps a short, high-impact deadline outrank a noisy thread.</p>
<div className="demo" style={{marginTop:34}}>
<div className="formgrid">{[["firstName","First name"],["role","Role"],["team","Team or function"],["projects","Important projects"],["leaveStart","Leave start"],["leaveEnd","Return date"]].map(([key,label])=>
<div className="field" key={key}>
<label>{label}</label>
<input type={key.includes("leave")?"date":"text"} value={profile[key as keyof Profile]} onChange={e=>setProfile({...profile,[key]:e.target.value})}/>
</div>)}<div className="field wide">
<label>Current responsibilities</label>
<textarea value={profile.responsibilities} onChange={e=>setProfile({...profile,responsibilities:e.target.value})}/>
</div>
<div className="field wide">
<label>Workspace</label>
<select>
<option>Demo workspace — sample Gmail + Calendar</option>
<option disabled>Google Gmail + Calendar — configure OAuth</option>
<option disabled>Microsoft Outlook — coming soon</option>
</select>
</div>
</div>
<div className="actions">
<button className="button blue" onClick={run}>Reconstruct my time away</button>
<button className="button secondary" onClick={()=>setStage("landing")}>Back</button>
</div>
<p style={{fontSize:12,color:"var(--muted)"}}>Read-only by design. Nothing is sent, changed, or added to your calendar.</p>
</div>
</main>;
if(stage==="briefing"&&result){const meaningful=result.storylines.filter(s=>s.type!=="noise");return <>
<nav className="shell nav">
<Link className="brand brand-logo" href="/" aria-label="Reboard home"><Image src="/reboard-logo.png" width={989} height={344} priority alt="Reboard — return to work, reconstructed" /></Link>
<div className="navlinks">
<a href="#changes">Changes</a>
<a href="#priorities">Priorities</a>
<a href="#ask">Ask</a>
<a href="/app/connect">Google</a>
<button className="button secondary" onClick={()=>setStage("onboarding")}>New briefing</button>
</div>
</nav>
<main className="shell briefing">
<div className="brief-head">
<div>
<span className="day">Day 1</span>
<h1>Good morning, {profile.firstName}.<br/>Here is what changed.</h1>
<p className="lead">A role-aware briefing reconstructed across email and calendar evidence.</p>
</div>
<span className="tag">Mode: {result.mode}</span>
</div>
<div className="stats">{[["14","days away"],[String(result.sources.filter(s=>s.kind==="email").length),"emails analyzed"],[String(result.sources.filter(s=>s.kind==="calendar").length),"calendar events"],[String(meaningful.length),"meaningful storylines"],["2","urgent actions"]].map(([n,l])=>
<div className="card stat" key={l}>
<strong>{n}</strong>
<span>{l}</span>
</div>)}</div>
<div className="columns">
<div className="stack" id="changes">
<h2 className="serif">What changed</h2>{meaningful.slice(0,5).map(story=>
<article className="card story" key={story.id}>
<div className="story-top">
<div>
<span className="tag">{story.type.replaceAll("_"," ")} · {story.id}</span>
<h3>{story.headline}</h3>
</div>
<span>{Math.round(story.confidence*100)}%</span>
</div>
<p>{story.summary}</p>
<p className="why">
<strong>Why it matters:</strong> {story.whyItMatters}</p>
<button className="button secondary" onClick={()=>setOpen(open===story.id?null:story.id)}>{open===story.id?"Hide evidence":`View ${story.evidenceSourceIds.length} sources`}</button>{story.responseNeeded&&<button className="button blue" style={{marginLeft:8}} onClick={()=>makeDraft(story)}>Draft reply</button>}{open===story.id&&<div className="evidence">{result.sources.filter(source=>story.evidenceSourceIds.includes(source.id)).map(source=>
<div className="source" key={source.id}>
<strong>{source.id} · {source.kind}</strong> — {source.title}<br/>
<span>{source.body}</span>
</div>)}</div>}</article>)}<section id="ask" className="card">
<span className="tag">Grounded Q&A</span>
<h2 className="serif" style={{fontSize:36}}>Ask Reboard</h2>
<div className="chatbox">
<input value={question} onChange={e=>setQuestion(e.target.value)} onKeyDown={e=>e.key==="Enter"&&ask()}/>
<button className="button blue" onClick={ask}>Ask</button>
</div>{answer&&<div className="answer">{answer.answer}<p>
<strong>Evidence:</strong> {answer.citations.join(", ")}</p>
</div>}</section>{draft&&<section className="card">
<span className="tag">Editable · never sent automatically</span>
<h2 className="serif" style={{fontSize:36}}>Draft reply</h2>
<textarea className="draft" value={draft} onChange={e=>setDraft(e.target.value)}/>
<p>Review and copy when ready. Reboard cannot send this message.</p>
</section>}</div>
<aside className="stack" id="priorities">
<h2 className="serif">Your priorities</h2>{result.briefing.priorities.map((priority,index)=>
<div className="card priority" key={priority.id}>
<div className="num">{index+1}</div>
<div>
<span className={priority.urgency==="now"?"urgent":"tag"}>{priority.urgency.replace("_"," ")}</span>
<h3>{priority.task}</h3>
<p>{priority.reason}</p>
<small>{priority.effort} · Owner: {priority.owner}</small>
</div>
</div>)}<div className="card">
<span className="tag">Your first day</span>
<h2 className="serif" style={{fontSize:36}}>A calmer plan</h2>{result.briefing.dayPlan.map(item=>
<div className="plan-row" key={item.time}>
<strong>{item.time}</strong>
<span>{item.task}</span>
</div>)}</div>
<div className="card">
<span className="tag">Safe to defer</span>
<p>Routine newsletter, successful build notification, and the recurring team sync.</p>
</div>
</aside>
</div>
</main>
</>}
return <>
<nav className="shell nav">
<Link className="brand brand-logo" href="/" aria-label="Reboard home"><Image src="/reboard-logo.png" width={989} height={344} priority alt="Reboard — return to work, reconstructed" /></Link>
<div className="navlinks">
<a href="#problem">The problem</a>
<a href="#founders">Team</a>
<a href="/app/connect">Connect Google</a>
<a href="/privacy">Privacy</a>
<button className="button" onClick={()=>setStage("onboarding")}>Create my briefing</button>
</div>
</nav>
<main>
<section className="shell hero">
<div className="hero-copy">
<div className="sticker sticker-beans" aria-hidden="true"><span>&#9679;</span><span>&#9679;</span><span>&#9679;</span></div>
<span className="eyebrow">Your first morning back, reconstructed.</span>
<h1 className="serif">You do not have an inbox problem.<br/>You have a context problem.</h1>
<p>Reboard reconstructs the decisions, deadlines, ownership changes, and open actions that occurred while you were away—then tells you what matters first.</p>
<div className="actions">
<button className="button blue" onClick={()=>setStage("onboarding")}>Create my return briefing</button>
<button className="button secondary" onClick={()=>{setStage("onboarding")}}>Try the demo</button>
</div>
<div className="morning-note"><span>&#9749;</span><span>Made for the first coffee back.</span></div>
</div>
<div className="desk">
<div className="sticker sticker-cup" aria-hidden="true"><span className="steam-lines">~</span><span>&#9749;</span></div>
<span className="day">Day 1</span>
<div className="sign">Welcome back.<br/>We kept the context.</div>
<div className="cup"/>
<p style={{textAlign:"center"}}>Five meaningful changes.<br/>Two things need you before lunch.</p>
</div>
</section>
<section className="section" id="problem">
<div className="shell">
<span className="eyebrow">What returning really feels like</span>
<h2>Information is everywhere.<br/>The connecting story is not.</h2>
<p className="lead">Monday morning can begin with hundreds of messages, moved meetings, policy updates, unfamiliar acronyms, and decisions buried in long threads. The facts still exist—but the context connecting them to your role has disappeared.</p>
<div className="problem-grid">
<div className="card">
<h3>Traditional summary</h3>
<p>Explains what each message said, one item at a time.</p>
</div>
<div className="card">
<h3>Reconstructed storyline</h3>
<p>Connects an invite, reschedule, decision, owner change, and deadline into one change.</p>
</div>
<div className="card">
<h3>Role-aware priority</h3>
<p>Explains why it matters to you and what you should do first.</p>
</div>
</div>
</div>
</section>
<section className="section team-section" id="founders">
<div className="shell">
<span className="eyebrow">Built from a real workplace problem</span>
<h2>Small team. Clear focus.</h2>
<p className="lead">One founder leads technical development; the other leads business and product direction. Together, we are building a calmer way to return to work.</p>
<div className="founders">
<div className="card founder-card">
<span className="founder-mark">ZH</span>
<div>
<h3>Zeynab Huseynli</h3>
<span className="tag">Technical development</span>
<p>Builds the system and turns complex context into a clear, reliable product experience.</p>
<a href="https://www.linkedin.com/in/zeynabhuseynli/" target="_blank" rel="noreferrer">LinkedIn ↗</a>
</div>
</div>
<div className="card founder-card">
<span className="founder-mark">RS</span>
<div>
<h3>Ravan Sharifov</h3>
<span className="tag">Business &amp; product</span>
<p>Leads product direction, business strategy, and the workflow Reboard is designed to improve.</p>
<a href="https://www.linkedin.com/in/ravan-sharifov-32a4b7224/" target="_blank" rel="noreferrer">LinkedIn ↗</a>
</div>
</div>
</div>
</div>
</section>
</main>
<footer className="shell footer">
<span>Reboard · OpenAI Build Week · Work &amp; Productivity</span>
<span>Read-only. Human-reviewed. Context first.</span>
</footer>
</>}

