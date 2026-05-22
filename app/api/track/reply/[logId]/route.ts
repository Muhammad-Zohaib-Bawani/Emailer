import { NextRequest } from "next/server";
import { logsDb } from "@/lib/db";

export async function POST(_req: NextRequest, { params }: { params: Promise<{ logId: string }> }) {
  const { logId } = await params;
  await logsDb.markReplied(Number(logId));
  return Response.json({ ok: true });
}
