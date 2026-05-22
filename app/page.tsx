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
    <div className="p-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-gray-500 mt-1">Your cold email outreach overview</p>
      </div>

      {gmailStatus && !gmailStatus.connected && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-3">
          <span className="text-amber-500 text-xl">⚠️</span>
          <div className="flex-1">
            <p className="font-medium text-amber-800">Gmail not connected</p>
            <p className="text-sm text-amber-700">Connect your Gmail account to start sending emails.</p>
          </div>
          <Link href="/settings" className="px-4 py-2 bg-amber-500 text-white rounded-lg text-sm font-medium hover:bg-amber-600 transition-colors">
            Connect Gmail
          </Link>
        </div>
      )}

      {gmailStatus?.connected && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3">
          <span className="text-green-500 text-xl">✅</span>
          <p className="text-green-800 font-medium">Gmail connected: {gmailStatus.email}</p>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Contacts" value={stats?.totalContacts ?? "—"} icon="👥" color="blue" />
        <StatCard label="Emails Sent" value={stats?.totalSent ?? "—"} icon="📤" color="indigo" />
        <StatCard label="Open Rate" value={stats ? `${stats.openRate}%` : "—"} icon="👁️" color="green" />
        <StatCard label="Reply Rate" value={stats ? `${stats.replyRate}%` : "—"} icon="💬" color="purple" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Campaigns" value={stats?.totalCampaigns ?? "—"} icon="📧" color="gray" />
        <StatCard label="Sent Campaigns" value={stats?.sentCampaigns ?? "—"} icon="✅" color="gray" />
        <StatCard label="Emails Opened" value={stats?.totalOpened ?? "—"} icon="📬" color="gray" />
        <StatCard label="Replies" value={stats?.totalReplied ?? "—"} icon="↩️" color="gray" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <QuickAction
          href="/contacts"
          icon="👥"
          title="Manage Contacts"
          desc="Add, import, or manage your contact list"
          action="Go to Contacts"
        />
        <QuickAction
          href="/campaigns/new"
          icon="✍️"
          title="New Campaign"
          desc="Write a cold email with AI assistance and send it"
          action="Create Campaign"
        />
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, color }: { label: string; value: string | number; icon: string; color: string }) {
  const colors: Record<string, string> = {
    blue: "bg-blue-50 border-blue-100",
    indigo: "bg-indigo-50 border-indigo-100",
    green: "bg-green-50 border-green-100",
    purple: "bg-purple-50 border-purple-100",
    gray: "bg-white border-gray-200",
  };

  return (
    <div className={`p-5 rounded-xl border ${colors[color] ?? colors.gray}`}>
      <div className="text-2xl mb-2">{icon}</div>
      <div className="text-2xl font-bold text-gray-900">{value}</div>
      <div className="text-sm text-gray-500 mt-1">{label}</div>
    </div>
  );
}

function QuickAction({ href, icon, title, desc, action }: { href: string; icon: string; title: string; desc: string; action: string }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6">
      <div className="text-3xl mb-3">{icon}</div>
      <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
      <p className="text-sm text-gray-500 mb-4">{desc}</p>
      <Link href={href} className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
        {action}
      </Link>
    </div>
  );
}
