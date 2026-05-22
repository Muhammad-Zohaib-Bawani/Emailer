import { NextRequest } from "next/server";
import { campaignsDb, contactsDb, logsDb } from "@/lib/db";
import { sendEmail } from "@/lib/gmail";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const campaignId = Number(id);
  const body = await request.json();

  const campaign = await campaignsDb.getById(campaignId);
  if (!campaign) return Response.json({ error: "Campaign not found" }, { status: 404 });
  if (campaign.status === "sent") {
    return Response.json({ error: "Campaign already sent" }, { status: 400 });
  }

  let contacts = await contactsDb.getAll();
  if (body.contactIds && Array.isArray(body.contactIds)) {
    contacts = contacts.filter(c => body.contactIds.includes(c.id));
  } else if (campaign.niche) {
    contacts = contacts.filter(c => c.niche === campaign.niche);
  }

  if (contacts.length === 0) {
    return Response.json({ error: "No contacts found to send to" }, { status: 400 });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const results = { sent: 0, failed: 0, errors: [] as string[] };

  await campaignsDb.update(campaignId, { status: "sending" });

  for (const contact of contacts) {
    const logResult = await logsDb.create({
      campaign_id: campaignId,
      contact_id: contact.id,
      email: contact.email,
      status: "pending",
      sent_at: null,
      opened_at: null,
      replied: 0,
      error: null,
    });
    const logId = logResult.lastInsertRowid;
    const trackingPixelUrl = `${appUrl}/api/track/open/${logId}`;

    const personalizedSubject = personalizeText(campaign.subject, contact);
    const personalizedBody = personalizeText(campaign.body, contact);

    try {
      await sendEmail({
        to: contact.email,
        subject: personalizedSubject,
        body: personalizedBody,
        trackingPixelUrl,
      });

      await logsDb.updateStatus(logId, "sent", { sent_at: new Date().toISOString() });
      results.sent++;
      await sleep(300);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Unknown error";
      await logsDb.updateStatus(logId, "failed", { error: errorMsg });
      results.failed++;
      results.errors.push(`${contact.email}: ${errorMsg}`);
    }
  }

  await campaignsDb.update(campaignId, {
    status: "sent",
    sent_at: new Date().toISOString(),
  });

  return Response.json(results);
}

function personalizeText(
  text: string,
  contact: { name: string | null; email: string; company: string | null; niche: string | null }
) {
  return text
    .replace(/\{\{name\}\}/gi, contact.name || contact.email.split("@")[0])
    .replace(/\{\{email\}\}/gi, contact.email)
    .replace(/\{\{company\}\}/gi, contact.company || "your company")
    .replace(/\{\{niche\}\}/gi, contact.niche || "your industry");
}

function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
