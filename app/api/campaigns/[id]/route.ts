import { NextRequest } from "next/server";
import { campaignsDb, logsDb } from "@/lib/db";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [campaign, logs] = await Promise.all([
    campaignsDb.getById(Number(id)),
    logsDb.getByCampaign(Number(id)),
  ]);
  if (!campaign) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ ...campaign, logs });
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const update: Record<string, unknown> = {};
  if (body.name !== undefined) update.name = body.name;
  if (body.subject !== undefined) update.subject = body.subject;
  if (body.body !== undefined) update.body = body.body;
  if (body.niche !== undefined) update.niche = body.niche;
  if (body.status !== undefined) update.status = body.status;
  await campaignsDb.update(Number(id), update);
  return Response.json({ ok: true });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await campaignsDb.delete(Number(id));
  return Response.json({ ok: true });
}
