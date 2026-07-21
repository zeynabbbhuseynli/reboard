export type StorylineType = "decision"|"deadline_change"|"ownership_change"|"status_update"|"risk"|"request"|"policy_change"|"noise";
export type Source = { id:string; kind:"email"|"calendar"; date:string; title:string; sender?:string; attendees?:string[]; body:string; project?:string };
export type Storyline = { id:string; type:StorylineType; headline:string; summary:string; date:string; people:string[]; projects:string[]; changed:string; whyItMatters:string; evidenceSourceIds:string[]; confidence:number; responseNeeded:boolean };
export type Priority = { id:string; task:string; reason:string; storylineId:string; urgency:"now"|"today"|"this_week"|"later"; owner:string; effort:string };
export type Briefing = { topChanges:string[]; priorities:Priority[]; firstActions:string[]; responseItems:string[]; safeToIgnore:string[]; questions:string[]; dayPlan:{time:string; task:string}[] };
export type Profile = { firstName:string; role:string; team:string; responsibilities:string; projects:string; leaveStart:string; leaveEnd:string };

