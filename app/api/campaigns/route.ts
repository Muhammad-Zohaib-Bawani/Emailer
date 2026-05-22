import { NextRequest } from "next/server";
import { campaignsDb } from "@/lib/db";

export async function GET() {
  const campaigns = await campaignsDb.getAll();
  return Response.json(campaigns);
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  if (!body.name || !body.subject || !body.body) {
    return Response.json({ error: "name, subject, and body are required" }, { status: 400 });
  }

  const result = await campaignsDb.create({
    name: body.name,
    subject: body.subject,
    body: body.body,
    niche: body.niche ?? null,
    status: "draft",
  });

  return Response.json({ id: result.lastInsertRowid }, { status: 201 });
}
