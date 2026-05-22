"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

type EmailLog = {
  id: number;
  email: string;
  status: string;
  sent_at: string | null;
  opened_at: string | null;
  replied: number;
  error: string | null;
};

type Campaign = {
  id: number;
  name: string;
  subject: string;
  body: string;
  niche: string | null;
  status: string;
  created_at: string;
  sent_at: string | null;
  logs: EmailLog[];
};

type Contact = { id: number; email: string; name: string | null; niche: string | null };

export default function CampaignDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedContacts, setSelectedContacts] = useState<number[]>([]);
  const [sending, setSending] = useState(false);
  const [sendResult, setSendResult] = useState<{ sent: number; failed: number; errors: string[] } | null>(null);

  async function load() {
    const [cRes, ctRes] = await Promise.all([
      fetch(`/api/campaigns/${id}`),
      fetch("/api/contacts"),
    ]);
    const c = await cRes.json();
    const ct = await ctRes.json();
    setCampaign(c);
    setContacts(ct);
    if (c.niche) {
      setSelectedContacts(ct.filter((x: Contact) => x.niche === c.niche).map((x: Contact) => x.id));
    } else {
      setSelectedContacts(ct.map((x: Contact) => x.id));
    }
  }

  useEffect(() => { load(); }, [id]);

  async function sendCampaign() {
    if (selectedContacts.length === 0) { alert("Select at least one contact"); return; }
    if (!confirm(`Send this campaign to ${selectedContacts.length} contacts?`)) return;
    setSending(true);
    setSendResult(null);
    try {
      const res = await fetch(`/api/campaigns/${id}/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contactIds: selectedContacts }),
      });
      const result = await res.json();
      if (!res.ok) { alert(result.error); return; }
      setSendResult(result);
      load();
    } finally {
      setSending(false);
    }
  }

  async function markReplied(logId: number) {
    await fetch(`/api/track/reply/${logId}`, { method: "POST" });
    load();
  }

  if (!campaign) return <div className="p-8 text-gray-400">Loading...</div>;

  const sentLogs = campaign.logs.filter(l => l.status !== "pending");
  const openedCount = sentLogs.filter(l => l.opened_at).length;
  const repliedCount = sentLogs.filter(l => l.replied).length;

  return (
    <div className="p-8 max-w-5xl">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/campaigns" className="text-gray-500 hover:text-gray-700 text-sm">← Campaigns</Link>
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-gray-900">{campaign.name}</h2>
          <p className="text-gray-500 text-sm">Subject: {campaign.subject}</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
          campaign.status === "sent" ? "bg-green-100 text-green-700" :
          campaign.status === "sending" ? "bg-yellow-100 text-yellow-700" :
          "bg-gray-100 text-gray-600"
        }`}>{campaign.status}</span>
      </div>

      {sendResult && (
        <div className={`mb-6 p-4 rounded-xl border ${sendResult.failed > 0 ? "bg-yellow-50 border-yellow-200" : "bg-green-50 border-green-200"}`}>
          <p className="font-medium">Send complete: {sendResult.sent} sent, {sendResult.failed} failed</p>
          {sendResult.errors.map((e, i) => <p key={i} className="text-sm text-red-600 mt-1">{e}</p>)}
        </div>
      )}

      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Sent", value: sentLogs.length },
          { label: "Opened", value: openedCount },
          { label: "Open Rate", value: sentLogs.length ? `${Math.round(openedCount / sentLogs.length * 100)}%` : "0%" },
          { label: "Replies", value: repliedCount },
        ].map(s => (
          <div key={s.label} className="bg-white border border-gray-200 rounded-xl p-4">
            <div className="text-xl font-bold text-gray-900">{s.value}</div>
            <div className="text-sm text-gray-500 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-5">
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h3 className="font-semibold text-gray-900 mb-3">Email Preview</h3>
            <div className="bg-gray-50 rounded-lg p-4 text-sm whitespace-pre-wrap font-mono text-gray-700">{campaign.body}</div>
          </div>

          {sentLogs.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
              <div className="p-4 border-b border-gray-100">
                <h3 className="font-semibold text-gray-900">Sent Emails</h3>
              </div>
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium">Email</th>
                    <th className="text-left px-4 py-3 font-medium">Status</th>
                    <th className="text-left px-4 py-3 font-medium">Opened</th>
                    <th className="text-left px-4 py-3 font-medium">Replied</th>
                    <th className="px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {sentLogs.map(log => (
                    <tr key={log.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-900">{log.email}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                          log.status === "opened" ? "bg-green-100 text-green-700" :
                          log.status === "sent" ? "bg-blue-100 text-blue-700" :
                          log.status === "failed" ? "bg-red-100 text-red-700" :
                          "bg-gray-100 text-gray-600"
                        }`}>{log.status}</span>
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs">
                        {log.opened_at ? `✅ ${log.opened_at.split("T")[0]}` : "—"}
                      </td>
                      <td className="px-4 py-3">
                        {log.replied ? <span className="text-green-600 text-xs font-medium">✅ Replied</span> : "—"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {!log.replied && (
                          <button onClick={() => markReplied(log.id)} className="text-xs text-blue-600 hover:underline">
                            Mark Replied
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="space-y-4">
          {campaign.status !== "sent" && (
            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <h3 className="font-semibold text-gray-900 mb-3">Send Campaign</h3>
              <p className="text-sm text-gray-500 mb-3">
                {selectedContacts.length} contact{selectedContacts.length !== 1 ? "s" : ""} selected
              </p>
              <div className="max-h-48 overflow-y-auto border border-gray-200 rounded-lg mb-4">
                {contacts.map(c => (
                  <label key={c.id} className="flex items-center gap-2 px-3 py-2 hover:bg-gray-50 cursor-pointer text-sm">
                    <input
                      type="checkbox"
                      checked={selectedContacts.includes(c.id)}
                      onChange={e => setSelectedContacts(prev =>
                        e.target.checked ? [...prev, c.id] : prev.filter(x => x !== c.id)
                      )}
                      className="rounded"
                    />
                    <span className="truncate">{c.email}</span>
                    {c.niche && <span className="text-xs text-blue-600 shrink-0">{c.niche}</span>}
                  </label>
                ))}
              </div>
              <button
                onClick={sendCampaign}
                disabled={sending || selectedContacts.length === 0}
                className="w-full py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {sending ? "Sending..." : `Send to ${selectedContacts.length} Contacts`}
              </button>
            </div>
          )}

          <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 text-xs text-amber-800">
            <p className="font-medium mb-1">Reply Tracking</p>
            <p>Gmail doesn't auto-detect replies. Click "Mark Replied" manually when you receive a reply, or check your inbox.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
