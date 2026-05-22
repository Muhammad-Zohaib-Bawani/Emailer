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

  const statusConfig: Record<string, { dot: string; badge: string; label: string }> = {
    draft:   { dot: "bg-gray-400",   badge: "bg-gray-100 text-gray-600",     label: "Draft" },
    sending: { dot: "bg-yellow-400", badge: "bg-yellow-100 text-yellow-700", label: "Sending" },
    sent:    { dot: "bg-green-400",  badge: "bg-green-100 text-green-700",   label: "Sent" },
  };

  return (
    <div className="p-8 max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Campaigns</h2>
          <p className="text-gray-500 text-sm mt-1">{campaigns.length} total campaign{campaigns.length !== 1 ? "s" : ""}</p>
        </div>
        <Link href="/campaigns/new" className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          New Campaign
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-gray-400">
          <svg className="animate-spin mr-2" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
          Loading...
        </div>
      ) : campaigns.length === 0 ? (
        <div className="text-center py-20 bg-white border border-gray-200 rounded-xl">
          <div className="w-14 h-14 bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-4">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
              <polyline points="22,6 12,13 2,6"/>
            </svg>
          </div>
          <p className="font-semibold text-gray-700 mb-1">No campaigns yet</p>
          <p className="text-sm text-gray-400 mb-5">Create your first campaign to start reaching out</p>
          <Link href="/campaigns/new" className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Create Campaign
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {campaigns.map(c => {
            const st = statusConfig[c.status] ?? statusConfig.draft;
            return (
              <div key={c.id} className="bg-white border border-gray-200 rounded-xl p-5 flex items-center gap-4 hover:shadow-sm transition-shadow">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2.5 mb-1.5">
                    <h3 className="font-semibold text-gray-900 truncate">{c.name}</h3>
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${st.badge}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${st.dot} inline-block`} />
                      {st.label}
                    </span>
                    {c.niche && (
                      <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full text-xs font-medium border border-blue-100">{c.niche}</span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 truncate mb-1">{c.subject}</p>
                  <p className="text-xs text-gray-400">
                    Created {c.created_at.split("T")[0]}
                    {c.sent_at && <> · Sent {c.sent_at.split("T")[0]}</>}
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Link href={`/campaigns/${c.id}`} className="px-3 py-1.5 border border-gray-200 text-gray-600 rounded-lg text-xs font-medium hover:bg-gray-50 transition-colors">
                    View
                  </Link>
                  {c.status === "draft" && (
                    <Link href={`/campaigns/${c.id}/edit`} className="px-3 py-1.5 border border-blue-200 text-blue-600 rounded-lg text-xs font-medium hover:bg-blue-50 transition-colors">
                      Edit
                    </Link>
                  )}
                  <button onClick={() => deleteCampaign(c.id)} className="px-3 py-1.5 border border-red-200 text-red-500 rounded-lg text-xs font-medium hover:bg-red-50 transition-colors">
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
