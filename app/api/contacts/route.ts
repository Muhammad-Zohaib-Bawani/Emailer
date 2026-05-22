import { NextRequest } from "next/server";
import { contactsDb } from "@/lib/db";

export async function GET() {
  const contacts = await contactsDb.getAll();
  return Response.json(contacts);
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  if (!body.email) {
    return Response.json({ error: "Email is required" }, { status: 400 });
  }

  // Bulk import
  if (Array.isArray(body.contacts)) {
    const rows = body.contacts.map((c: { email: string; name?: string; niche?: string; company?: string; data?: object }) => ({
      email: c.email,
      name: c.name ?? null,
      niche: c.niche ?? null,
      company: c.company ?? null,
      data: JSON.stringify(c.data ?? {}),
    }));
    const inserted = await contactsDb.bulkInsert(rows);
    return Response.json({ inserted });
  }

  try {
    const result = await contactsDb.create({
      email: body.email,
      name: body.name ?? null,
      niche: body.niche ?? null,
      company: body.company ?? null,
      data: JSON.stringify(body.data ?? {}),
    });
    return Response.json({ id: result.lastInsertRowid }, { status: 201 });
  } catch {
    return Response.json({ error: "Email already exists" }, { status: 409 });
  }
}
