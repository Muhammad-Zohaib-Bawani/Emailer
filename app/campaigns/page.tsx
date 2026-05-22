"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Mail, Loader2, Eye, Pencil, Trash2 } from "lucide-react";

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
    sent:    { dot: "bg-green-500",  badge: "bg-green-100 text-green-700",   label: "Sent" },
  };

  return (
    <div className="p-8 max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Campaigns</h2>
          <p className="text-gray-500 text-sm mt-1">{campaigns.length} total campaign{campaigns.length !== 1 ? "s" : ""}</p>
        </div>
        <Link href="/campaigns/new" className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm">
          <Plus size={16} />
          New Campaign
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-gray-400 gap-2">
          <Loader2 size={18} className="animate-spin" />
          <span className="text-sm">Loading campaigns...</span>
        </div>
      ) : campaigns.length === 0 ? (
        <div className="text-center py-20 bg-white border border-gray-200 rounded-xl">
          <div className="w-14 h-14 bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-4">
            <Mail size={24} className="text-gray-400" />
          </div>
          <p className="font-semibold text-gray-700 mb-1">No campaigns yet</p>
          <p className="text-sm text-gray-400 mb-5">Create your first campaign to start reaching out</p>
          <Link href="/campaigns/new" className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors">
            <Plus size={15} />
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
                      <span className="px-2.5 py-0.5 bg-blue-50 text-blue-700 rounded-full text-xs font-medium border border-blue-100">{c.niche}</span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 truncate mb-1">{c.subject}</p>
                  <p className="text-xs text-gray-400">
                    Created {c.created_at.split("T")[0]}
                    {c.sent_at && <> · Sent {c.sent_at.split("T")[0]}</>}
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Link href={`/campaigns/${c.id}`} className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 text-gray-600 rounded-lg text-xs font-medium hover:bg-gray-50 transition-colors">
                    <Eye size={13} /> View
                  </Link>
                  {c.status === "draft" && (
                    <Link href={`/campaigns/${c.id}/edit`} className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-blue-200 text-blue-600 rounded-lg text-xs font-medium hover:bg-blue-50 transition-colors">
                      <Pencil size={13} /> Edit
                    </Link>
                  )}
                  <button onClick={() => deleteCampaign(c.id)} className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-red-200 text-red-500 rounded-lg text-xs font-medium hover:bg-red-50 transition-colors">
                    <Trash2 size={13} /> Delete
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
