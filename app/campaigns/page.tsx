"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Campaign = {
  id: number;
  name: string;
  subject: string;
  niche: string | null;
  status: string;
  created_at: string;
  sent_at: string | null;
};

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/campaigns");
    setCampaigns(await res.json());
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function deleteCampaign(id: number) {
    if (!confirm("Delete this campaign?")) return;
    await fetch(`/api/campaigns/${id}`, { method: "DELETE" });
    load();
  }

  const statusColor: Record<string, string> = {
    draft: "bg-gray-100 text-gray-600",
    sending: "bg-yellow-100 text-yellow-700",
    sent: "bg-green-100 text-green-700",
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Campaigns</h2>
          <p className="text-gray-500 text-sm mt-1">{campaigns.length} total campaigns</p>
        </div>
        <Link href="/campaigns/new" className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
          + New Campaign
        </Link>
      </div>

      {loading ? (
        <div className="text-center text-gray-400 py-16">Loading...</div>
      ) : campaigns.length === 0 ? (
        <div className="text-center py-16 bg-white border border-gray-200 rounded-xl">
          <div className="text-4xl mb-3">📧</div>
          <p className="text-gray-500 mb-4">No campaigns yet</p>
          <Link href="/campaigns/new" className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">
            Create your first campaign
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {campaigns.map(c => (
            <div key={c.id} className="bg-white border border-gray-200 rounded-xl p-5 flex items-center gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1">
                  <h3 className="font-semibold text-gray-900 truncate">{c.name}</h3>
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusColor[c.status] ?? "bg-gray-100 text-gray-600"}`}>
                    {c.status}
                  </span>
                  {c.niche && (
                    <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs">{c.niche}</span>
                  )}
                </div>
                <p className="text-sm text-gray-500 truncate">Subject: {c.subject}</p>
                <p className="text-xs text-gray-400 mt-1">
                  Created {c.created_at.split("T")[0]}
                  {c.sent_at && ` · Sent ${c.sent_at.split("T")[0]}`}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <Link href={`/campaigns/${c.id}`} className="px-3 py-1.5 border border-gray-300 text-gray-700 rounded-lg text-xs font-medium hover:bg-gray-50 transition-colors">
                  View
                </Link>
                {c.status === "draft" && (
                  <Link href={`/campaigns/${c.id}/edit`} className="px-3 py-1.5 border border-blue-300 text-blue-700 rounded-lg text-xs font-medium hover:bg-blue-50 transition-colors">
                    Edit
                  </Link>
                )}
                <button onClick={() => deleteCampaign(c.id)} className="px-3 py-1.5 border border-red-200 text-red-600 rounded-lg text-xs font-medium hover:bg-red-50 transition-colors">
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
