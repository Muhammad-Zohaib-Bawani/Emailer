import { google } from "googleapis";
import { settingsDb } from "./db";

export function getOAuthClient() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
}

export function getAuthUrl() {
  const oauth2Client = getOAuthClient();
  return oauth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: [
      "https://www.googleapis.com/auth/gmail.send",
      "https://www.googleapis.com/auth/gmail.readonly",
      "https://www.googleapis.com/auth/userinfo.email",
    ],
  });
}

export async function getAuthorizedClient() {
  const tokens = await settingsDb.get("gmail_tokens");
  if (!tokens) return null;

  const oauth2Client = getOAuthClient();
  oauth2Client.setCredentials(JSON.parse(tokens));

  oauth2Client.on("tokens", async (newTokens) => {
    if (newTokens.refresh_token) {
      const existing = JSON.parse(await settingsDb.get("gmail_tokens") || "{}");
      await settingsDb.set("gmail_tokens", JSON.stringify({ ...existing, ...newTokens }));
    }
  });

  return oauth2Client;
}

export function isGmailConfigured(): boolean {
  return !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

export async function getConnectedEmail(): Promise<string | null> {
  return settingsDb.get("gmail_email");
}


export async function sendEmail({
  to,
  subject,
  body,
  trackingPixelUrl,
}: {
  to: string;
  subject: string;
  body: string;
  trackingPixelUrl?: string;
}) {
  const auth = await getAuthorizedClient();
  if (!auth) throw new Error("Gmail not connected. Please connect your Gmail in Settings.");

  const gmail = google.gmail({ version: "v1", auth });

  const htmlBody = body
    .replace(/\n/g, "<br>")
    .concat(trackingPixelUrl ? `<img src="${trackingPixelUrl}" width="1" height="1" style="display:none" />` : "");

  const rawMessage = makeRawEmail({ to, subject, htmlBody });

  const res = await gmail.users.messages.send({
    userId: "me",
    requestBody: { raw: rawMessage },
  });

  return res.data;
}

function makeRawEmail({ to, subject, htmlBody }: { to: string; subject: string; htmlBody: string }) {
  const messageParts = [
    `To: ${to}`,
    `Subject: =?UTF-8?B?${Buffer.from(subject).toString("base64")}?=`,
    "MIME-Version: 1.0",
    "Content-Type: text/html; charset=utf-8",
    "Content-Transfer-Encoding: base64",
    "",
    Buffer.from(htmlBody).toString("base64"),
  ];
  return Buffer.from(messageParts.join("\r\n")).toString("base64url");
}
