import { settingsDb } from "@/lib/db";
import { isGmailConfigured } from "@/lib/gmail";

export async function GET() {
  const tokens = settingsDb.get("gmail_tokens");
  const email = settingsDb.get("gmail_email");
  return Response.json({
    configured: isGmailConfigured(),
    connected: !!tokens,
    email: email ?? null,
    hasGroqKey: !!process.env.GROQ_API_KEY,
  });
}

export async function DELETE() {
  settingsDb.delete("gmail_tokens");
  settingsDb.delete("gmail_email");
  return Response.json({ ok: true });
}
