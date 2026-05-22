"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users, Send, Eye, MessageCircle, Mail, CheckCircle2,
  MailOpen, Reply, AlertTriangle, ArrowRight, PenLine
} from "lucide-react";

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
          <div className="w-9 h-9 bg-amber-100 rounded-lg flex items-center justify-center shrink-0">
            <AlertTriangle size={17} className="text-amber-600" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-amber-900 text-sm">Gmail not connected</p>
            <p className="text-xs text-amber-700 mt-0.5">Connect your Gmail account to start sending emails.</p>
          </div>
          <Link href="/settings" className="px-3 py-1.5 bg-amber-500 text-white rounded-lg text-xs font-semibold hover:bg-amber-600 transition-colors shrink-0">
            Connect Gmail
          </Link>
        </div>
      )}

      {gmailStatus?.connected && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3">
          <div className="w-9 h-9 bg-green-100 rounded-lg flex items-center justify-center shrink-0">
            <CheckCircle2 size={17} className="text-green-600" />
          </div>
          <p className="text-green-800 font-medium text-sm">Gmail connected: <span className="font-semibold">{gmailStatus.email}</span></p>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <StatCard label="Total Contacts" value={stats?.totalContacts ?? "—"} color="blue" Icon={Users} />
        <StatCard label="Emails Sent" value={stats?.totalSent ?? "—"} color="indigo" Icon={Send} />
        <StatCard label="Open Rate" value={stats ? `${stats.openRate}%` : "—"} color="green" Icon={Eye} />
        <StatCard label="Reply Rate" value={stats ? `${stats.replyRate}%` : "—"} color="purple" Icon={MessageCircle} />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Campaigns" value={stats?.totalCampaigns ?? "—"} color="gray" Icon={Mail} />
        <StatCard label="Sent Campaigns" value={stats?.sentCampaigns ?? "—"} color="gray" Icon={CheckCircle2} />
        <StatCard label="Emails Opened" value={stats?.totalOpened ?? "—"} color="gray" Icon={MailOpen} />
        <StatCard label="Replies" value={stats?.totalReplied ?? "—"} color="gray" Icon={Reply} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <QuickAction
          href="/contacts"
          title="Manage Contacts"
          desc="Add, import, or manage your contact list"
          action="Go to Contacts"
          Icon={Users}
          iconBg="bg-blue-100 text-blue-600"
        />
        <QuickAction
          href="/campaigns/new"
          title="New Campaign"
          desc="Write a cold email with AI assistance and send it"
          action="Create Campaign"
          Icon={PenLine}
          iconBg="bg-purple-100 text-purple-600"
        />
      </div>
    </div>
  );
}

type StatCardProps = { label: string; value: string | number; Icon: React.ElementType; color: string };

function StatCard({ label, value, Icon, color }: StatCardProps) {
  const colorMap: Record<string, { card: string; iconWrap: string }> = {
    blue:   { card: "bg-blue-50 border-blue-100",     iconWrap: "bg-blue-100 text-blue-600" },
    indigo: { card: "bg-indigo-50 border-indigo-100", iconWrap: "bg-indigo-100 text-indigo-600" },
    green:  { card: "bg-green-50 border-green-100",   iconWrap: "bg-green-100 text-green-600" },
    purple: { card: "bg-purple-50 border-purple-100", iconWrap: "bg-purple-100 text-purple-600" },
    gray:   { card: "bg-white border-gray-200",        iconWrap: "bg-gray-100 text-gray-500" },
  };
  const { card, iconWrap } = colorMap[color] ?? colorMap.gray;

  return (
    <div className={`p-5 rounded-xl border ${card}`}>
      <div className={`w-9 h-9 rounded-lg ${iconWrap} flex items-center justify-center mb-3`}>
        <Icon size={18} />
      </div>
      <div className="text-2xl font-bold text-gray-900 tracking-tight">{value}</div>
      <div className="text-xs text-gray-500 mt-1 font-medium">{label}</div>
    </div>
  );
}

function QuickAction({ href, Icon, iconBg, title, desc, action }: {
  href: string; Icon: React.ElementType; iconBg: string; title: string; desc: string; action: string;
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow">
      <div className={`w-11 h-11 rounded-xl ${iconBg} flex items-center justify-center mb-4`}>
        <Icon size={22} />
      </div>
      <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
      <p className="text-sm text-gray-500 mb-5">{desc}</p>
      <Link href={href} className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors">
        {action}
        <ArrowRight size={14} />
      </Link>
    </div>
  );
}
