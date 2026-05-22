import { NextRequest } from "next/server";
import { getOAuthClient } from "@/lib/gmail";
import { settingsDb } from "@/lib/db";
import { google } from "googleapis";
import { redirect } from "next/navigation";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const error = searchParams.get("error");

  if (error) {
    redirect("/settings?error=gmail_denied");
  }

  if (!code) {
    redirect("/settings?error=no_code");
  }

  try {
    const oauth2Client = getOAuthClient();
    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    settingsDb.set("gmail_tokens", JSON.stringify(tokens));

    // Get connected email address
    const oauth2 = google.oauth2({ version: "v2", auth: oauth2Client });
    const userInfo = await oauth2.userinfo.get();
    if (userInfo.data.email) {
      settingsDb.set("gmail_email", userInfo.data.email);
    }

    redirect("/settings?success=gmail_connected");
  } catch {
    redirect("/settings?error=oauth_failed");
  }
}
