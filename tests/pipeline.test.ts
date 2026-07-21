import test from "node:test";
import assert from "node:assert/strict";
import { loadDemoSources, prioritizeFixture, reconstructFixture } from "../lib/pipeline";
test("fixture pipeline reconstructs cross-source storylines",async()=>{const sources=await loadDemoSources();const storylines=reconstructFixture(sources);assert.equal(sources.filter(s=>s.kind==="email").length,16);assert.equal(sources.filter(s=>s.kind==="calendar").length,8);assert.ok(storylines.find(s=>s.id==="s-atlas")?.evidenceSourceIds.includes("c3"));assert.ok(storylines.find(s=>s.id==="s-atlas")?.evidenceSourceIds.includes("e2"));});
test("prioritization is role-aware and separates noise",async()=>{const storylines=reconstructFixture(await loadDemoSources());const briefing=prioritizeFixture(storylines,{firstName:"Alex",role:"Product Manager",team:"Product",responsibilities:"Launches",projects:"Atlas",leaveStart:"2026-07-06",leaveEnd:"2026-07-20"});assert.equal(briefing.priorities[0].storylineId,"s-analytics");assert.deepEqual(briefing.safeToIgnore,["s-noise"]);});

