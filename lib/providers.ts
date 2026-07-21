import emails from "@/lib/fixtures/sample-emails.json";
import events from "@/lib/fixtures/sample-events.json";
import type { Source } from "@/lib/types";
export interface EmailProvider { list(start:string,end:string):Promise<Source[]> }
export interface CalendarProvider { list(start:string,end:string):Promise<Source[]> }
const inWindow=(source:Source,start:string,end:string)=>new Date(source.date)>=new Date(start)&&new Date(source.date)<=new Date(end);
export class DemoEmailProvider implements EmailProvider { async list(start:string,end:string){ return (emails as Source[]).filter(source=>inWindow(source,start,end)); } }
export class DemoCalendarProvider implements CalendarProvider { async list(start:string,end:string){ return (events as Source[]).filter(source=>inWindow(source,start,end)); } }
export class GmailProvider implements EmailProvider { async list():Promise<Source[]>{ throw new Error("Google OAuth is not configured in this demo build."); } }
export class GoogleCalendarProvider implements CalendarProvider { async list():Promise<Source[]>{ throw new Error("Google OAuth is not configured in this demo build."); } }

