import { getAuthUrl, isGmailConfigured } from "@/lib/gmail";
import { redirect } from "next/navigation";

export async function GET() {
  if (!isGmailConfigured()) {
    return Response.json(
      { error: "Google OAuth not configured. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env.local" },
      { status: 400 }
    );
  }

  const url = getAuthUrl();
  redirect(url);
}
