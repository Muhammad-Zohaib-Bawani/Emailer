import { NextRequest } from "next/server";
import { contactsDb } from "@/lib/db";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const contact = await contactsDb.getById(Number(id));
  if (!contact) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json(contact);
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const update: Record<string, unknown> = {};
  if (body.email !== undefined) update.email = body.email;
  if (body.name !== undefined) update.name = body.name;
  if (body.niche !== undefined) update.niche = body.niche;
  if (body.company !== undefined) update.company = body.company;
  if (body.data !== undefined) update.data = JSON.stringify(body.data);
  await contactsDb.update(Number(id), update);
  return Response.json({ ok: true });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await contactsDb.delete(Number(id));
  return Response.json({ ok: true });
}
