import { contactsDb, campaignsDb, logsDb } from "@/lib/db";

export async function GET() {
  const [emailStats, campaigns, totalContacts] = await Promise.all([
    logsDb.stats(),
    campaignsDb.getAll(),
    contactsDb.count(),
  ]);

  return Response.json({
    totalContacts,
    totalCampaigns: campaigns.length,
    sentCampaigns: campaigns.filter(c => c.status === "sent").length,
    draftCampaigns: campaigns.filter(c => c.status === "draft").length,
    totalSent: emailStats.total_sent,
    totalOpened: emailStats.total_opened,
    totalReplied: emailStats.total_replied,
    totalFailed: emailStats.total_failed,
    openRate: emailStats.total_sent
      ? Math.round((emailStats.total_opened / emailStats.total_sent) * 100)
      : 0,
    replyRate: emailStats.total_sent
      ? Math.round((emailStats.total_replied / emailStats.total_sent) * 100)
      : 0,
  });
}
