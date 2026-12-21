// Next.js App Router route: GET /api/widget
// Returns the data the iPhone widget shows. Protected by WIDGET_TOKEN.
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type Task = { title: string; due?: string };
type Email = { from?: string; subject: string };

// TODO: replace these with the same functions your dashboard already uses
// to load its tasks and the emails waiting for a reply.
async function getTasks(): Promise<Task[]> {
  return [{ title: "Example task" }];
}
async function getEmailsToAnswer(): Promise<Email[]> {
  return [{ from: "Example", subject: "Example email" }];
}

export async function GET(req: Request) {
  const auth = req.headers.get("authorization") ?? "";
  const expected = process.env.WIDGET_TOKEN;
  if (!expected || auth !== `Bearer ${expected}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const [tasks, emails] = await Promise.all([getTasks(), getEmailsToAnswer()]);
  return NextResponse.json(
    { tasks, emails, updatedAt: new Date().toISOString() },
    { headers: { "Cache-Control": "no-store" } }
  );
}
