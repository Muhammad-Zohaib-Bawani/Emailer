import { contactsDb, campaignsDb, logsDb } from "@/lib/db";

export async function GET() {
  const emailStats = logsDb.stats();
  const campaigns = campaignsDb.getAll();
  const totalContacts = contactsDb.count();

  return Response.json({
    totalContacts,
    totalCampaigns: campaigns.length,
    sentCampaigns: campaigns.filter(c => c.status === "sent").length,
    draftCampaigns: campaigns.filter(c => c.status === "draft").length,
    totalSent: emailStats?.total_sent ?? 0,
    totalOpened: emailStats?.total_opened ?? 0,
    totalReplied: emailStats?.total_replied ?? 0,
    totalFailed: emailStats?.total_failed ?? 0,
    openRate: emailStats?.total_sent
      ? Math.round((emailStats.total_opened / emailStats.total_sent) * 100)
      : 0,
    replyRate: emailStats?.total_sent
      ? Math.round((emailStats.total_replied / emailStats.total_sent) * 100)
      : 0,
  });
}
