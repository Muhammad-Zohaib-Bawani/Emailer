"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Stats = {
  totalContacts: number;
  totalCampaigns: number;
  sentCampaigns: number;
  draftCampaigns: number;
  totalSent: number;
  totalOpened: number;
  totalReplied: number;
  totalFailed: number;
  openRate: number;
  replyRate: number;
};

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [gmailStatus, setGmailStatus] = useState<{ connected: boolean; email: string | null; configured: boolean } | null>(null);

  useEffect(() => {
    fetch("/api/stats").then(r => r.json()).then(setStats);
    fetch("/api/gmail/status").then(r => r.json()).then(setGmailStatus);
  }, []);

  return (
    <div className="p-8 max-w-6xl">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Dashboard</h2>
        <p className="text-gray-500 mt-1 text-sm">Your cold email outreach overview</p>
      </div>

      {gmailStatus && !gmailStatus.connected && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-3">
          <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center shrink-0">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </div>
          <div className="flex-1">
            <p className="font-semibold text-amber-900 text-sm">Gmail not connected</p>
            <p className="text-xs text-amber-700 mt-0.5">Connect your Gmail account to start sending emails.</p>
          </div>
          <Link href="/settings" className="px-3 py-1.5 bg-amber-500 text-white rounded-lg text-xs font-medium hover:bg-amber-600 transition-colors shrink-0">
            Connect Gmail
          </Link>
        </div>
      )}

      {gmailStatus?.connected && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3">
          <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center shrink-0">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <p className="text-green-800 font-medium text-sm">Gmail connected: <span className="font-semibold">{gmailStatus.email}</span></p>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <StatCard label="Total Contacts" value={stats?.totalContacts ?? "—"} color="blue"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>}
        />
        <StatCard label="Emails Sent" value={stats?.totalSent ?? "—"} color="indigo"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>}
        />
        <StatCard label="Open Rate" value={stats ? `${stats.openRate}%` : "—"} color="green"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>}
        />
        <StatCard label="Reply Rate" value={stats ? `${stats.replyRate}%` : "—"} color="purple"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>}
        />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Campaigns" value={stats?.totalCampaigns ?? "—"} color="gray"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>}
        />
        <StatCard label="Sent Campaigns" value={stats?.sentCampaigns ?? "—"} color="gray"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>}
        />
        <StatCard label="Emails Opened" value={stats?.totalOpened ?? "—"} color="gray"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.9 14.5 19.79 19.79 0 0 1 1.85 5.87 2 2 0 0 1 3.81 3.69h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 10a16 16 0 0 0 6.09 6.09l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>}
        />
        <StatCard label="Replies" value={stats?.totalReplied ?? "—"} color="gray"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/></svg>}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <QuickAction
          href="/contacts"
          title="Manage Contacts"
          desc="Add, import, or manage your contact list"
          action="Go to Contacts"
          icon={<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>}
          iconBg="bg-blue-100 text-blue-600"
        />
        <QuickAction
          href="/campaigns/new"
          title="New Campaign"
          desc="Write a cold email with AI assistance and send it"
          action="Create Campaign"
          icon={<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>}
          iconBg="bg-purple-100 text-purple-600"
        />
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, color }: { label: string; value: string | number; icon: React.ReactNode; color: string }) {
  const colorMap: Record<string, { card: string; iconWrap: string }> = {
    blue:   { card: "bg-blue-50 border-blue-100",   iconWrap: "bg-blue-100 text-blue-600" },
    indigo: { card: "bg-indigo-50 border-indigo-100", iconWrap: "bg-indigo-100 text-indigo-600" },
    green:  { card: "bg-green-50 border-green-100",  iconWrap: "bg-green-100 text-green-600" },
    purple: { card: "bg-purple-50 border-purple-100", iconWrap: "bg-purple-100 text-purple-600" },
    gray:   { card: "bg-white border-gray-200",       iconWrap: "bg-gray-100 text-gray-500" },
  };

  const { card, iconWrap } = colorMap[color] ?? colorMap.gray;

  return (
    <div className={`p-5 rounded-xl border ${card}`}>
      <div className={`w-9 h-9 rounded-lg ${iconWrap} flex items-center justify-center mb-3`}>
        {icon}
      </div>
      <div className="text-2xl font-bold text-gray-900 tracking-tight">{value}</div>
      <div className="text-xs text-gray-500 mt-1 font-medium">{label}</div>
    </div>
  );
}

function QuickAction({ href, icon, iconBg, title, desc, action }: {
  href: string; icon: React.ReactNode; iconBg: string; title: string; desc: string; action: string;
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-sm transition-shadow">
      <div className={`w-11 h-11 rounded-xl ${iconBg} flex items-center justify-center mb-4`}>
        {icon}
      </div>
      <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
      <p className="text-sm text-gray-500 mb-5">{desc}</p>
      <Link href={href} className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
        {action}
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
        </svg>
      </Link>
    </div>
  );
}
