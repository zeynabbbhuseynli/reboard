import { google } from "googleapis";
import emails from "@/lib/fixtures/sample-emails.json";
import events from "@/lib/fixtures/sample-events.json";
import type { Source } from "@/lib/types";

type OAuth2Client = InstanceType<typeof google.auth.OAuth2>;

export interface EmailProvider { list(start: string, end: string): Promise<Source[]> }
export interface CalendarProvider { list(start: string, end: string): Promise<Source[]> }

const inWindow = (source: Source, start: string, end: string) =>
  new Date(source.date) >= new Date(start) && new Date(source.date) <= new Date(end);

export class DemoEmailProvider implements EmailProvider {
  async list(start: string, end: string) {
    return (emails as Source[]).filter((source) => inWindow(source, start, end));
  }
}

export class DemoCalendarProvider implements CalendarProvider {
  async list(start: string, end: string) {
    return (events as Source[]).filter((source) => inWindow(source, start, end));
  }
}

function decodeBase64Url(value?: string | null) {
  if (!value) return "";
  return Buffer.from(value.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8");
}

function messageText(part: { mimeType?: string | null; body?: { data?: string | null }; parts?: unknown[] }): string {
  if (part.mimeType === "text/plain" && part.body?.data) return decodeBase64Url(part.body.data);
  for (const child of (part.parts ?? []) as typeof part[]) {
    const text = messageText(child);
    if (text) return text;
  }
  if (part.body?.data) return decodeBase64Url(part.body.data).replace(/<[^>]+>/g, " ");
  return "";
}

export class GmailProvider implements EmailProvider {
  constructor(private readonly auth: OAuth2Client) {}

  async list(start: string, end: string): Promise<Source[]> {
    const gmail = google.gmail({ version: "v1", auth: this.auth });
    const query = `after:${Math.floor(new Date(start).getTime() / 1000)} before:${Math.ceil(new Date(end).getTime() / 1000)}`;
    const ids: string[] = [];
    let pageToken: string | undefined;

    do {
      const page = await gmail.users.messages.list({ userId: "me", q: query, maxResults: 100, pageToken });
      ids.push(...(page.data.messages ?? []).flatMap((message) => message.id ? [message.id] : []));
      pageToken = page.data.nextPageToken ?? undefined;
    } while (pageToken && ids.length < 200);

    const messages = await Promise.all(ids.slice(0, 200).map(async (id) => {
      const response = await gmail.users.messages.get({ userId: "me", id, format: "full" });
      const message = response.data;
      const headers = new Map((message.payload?.headers ?? []).map((header) => [header.name?.toLowerCase(), header.value ?? ""]));
      return {
        id: `gmail-${id}`,
        kind: "email" as const,
        date: new Date(Number(message.internalDate ?? Date.now())).toISOString(),
        title: headers.get("subject") || "Untitled email",
        sender: headers.get("from") || "Unknown sender",
        body: messageText(message.payload ?? {}).replace(/\s+/g, " ").trim().slice(0, 6000),
      };
    }));

    return messages.sort((a, b) => a.date.localeCompare(b.date));
  }
}

export class GoogleCalendarProvider implements CalendarProvider {
  constructor(private readonly auth: OAuth2Client) {}

  async list(start: string, end: string): Promise<Source[]> {
    const calendar = google.calendar({ version: "v3", auth: this.auth });
    const sources: Source[] = [];
    let pageToken: string | undefined;

    do {
      const page = await calendar.events.list({
        calendarId: "primary",
        timeMin: new Date(start).toISOString(),
        timeMax: new Date(end).toISOString(),
        singleEvents: true,
        showDeleted: true,
        orderBy: "startTime",
        maxResults: 100,
        pageToken,
      });
      for (const event of page.data.items ?? []) {
        const date = event.start?.dateTime ?? event.start?.date ?? event.updated;
        if (!event.id || !date) continue;
        sources.push({
          id: `calendar-${event.id}`,
          kind: "calendar",
          date: new Date(date).toISOString(),
          title: `${event.summary ?? "Untitled event"}${event.status === "cancelled" ? " — canceled" : ""}`,
          attendees: (event.attendees ?? []).flatMap((attendee) => attendee.displayName || attendee.email ? [attendee.displayName ?? attendee.email ?? ""] : []),
          body: [event.description, event.location, event.status === "cancelled" ? "This event was canceled." : ""].filter(Boolean).join(" ").slice(0, 6000),
        });
      }
      pageToken = page.data.nextPageToken ?? undefined;
    } while (pageToken && sources.length < 200);

    return sources;
  }
}
