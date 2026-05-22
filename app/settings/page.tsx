"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Mail, CheckCircle2, X, Activity, Zap, Bot, Unlink } from "lucide-react";

type Status = {
  configured: boolean;
  connected: boolean;
  email: string | null;
  hasGroqKey: boolean;
};

function SettingsContent() {
  const [status, setStatus] = useState<Status | null>(null);
  const [disconnecting, setDisconnecting] = useState(false);
  const searchParams = useSearchParams();
  const success = searchParams.get("success");
  const error = searchParams.get("error");

  async function load() {
    const res = await fetch("/api/gmail/status");
    setStatus(await res.json());
  }

  useEffect(() => { load(); }, []);

  async function disconnect() {
    if (!confirm("Disconnect Gmail?")) return;
    setDisconnecting(true);
    await fetch("/api/gmail/status", { method: "DELETE" });
    load();
    setDisconnecting(false);
  }

  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Settings</h2>
        <p className="text-gray-500 text-sm mt-1">Configure Gmail and AI integrations</p>
      </div>

      {success === "gmail_connected" && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3">
          <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center shrink-0">
            <CheckCircle2 size={16} className="text-green-600" />
          </div>
          <p className="text-green-800 font-medium text-sm">Gmail connected successfully!</p>
        </div>
      )}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3">
          <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center shrink-0">
            <X size={16} className="text-red-600" />
          </div>
          <p className="text-red-800 text-sm">
            {error === "gmail_denied" ? "Access denied by Google" : error === "oauth_failed" ? "OAuth authentication failed" : error}
          </p>
        </div>
      )}

      <div className="space-y-5">
        {/* Gmail Card */}
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-red-50 rounded-lg flex items-center justify-center">
                <Mail size={18} className="text-red-500" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 text-sm">Gmail Account</h3>
                <p className="text-xs text-gray-500 mt-0.5">Connect your Gmail to send cold emails</p>
              </div>
            </div>
            {status?.connected && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                Connected
              </span>
            )}
          </div>
          <div className="p-5">
            {status?.connected ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
                  <div className="w-9 h-9 bg-white rounded-lg border border-gray-200 flex items-center justify-center shrink-0">
                    <Mail size={16} className="text-gray-500" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{status.email}</p>
                    <p className="text-xs text-gray-500">Sending emails from this address</p>
                  </div>
                </div>
                <button onClick={disconnect} disabled={disconnecting}
                  className="inline-flex items-center gap-2 px-4 py-2 border border-red-200 text-red-600 rounded-lg text-sm hover:bg-red-50 transition-colors disabled:opacity-50">
                  <Unlink size={14} />
                  {disconnecting ? "Disconnecting..." : "Disconnect Gmail"}
                </button>
              </div>
            ) : !status?.configured ? (
              <div className="space-y-4">
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                  <p className="font-semibold text-amber-900 text-sm mb-2">Setup required</p>
                  <p className="text-xs text-amber-700 mb-2">Add these to your <code className="bg-amber-100 px-1 rounded font-mono">.env.local</code>:</p>
                  <pre className="text-xs bg-amber-100 border border-amber-200 p-3 rounded-lg overflow-auto font-mono text-amber-900 leading-relaxed">
{`GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REDIRECT_URI=http://localhost:3000/api/gmail/callback`}
                  </pre>
                </div>
                <ol className="space-y-1.5 text-xs text-gray-500">
                  {[
                    <>Go to <strong className="text-gray-700">console.cloud.google.com</strong></>,
                    <>Create a new project</>,
                    <>Enable the <strong className="text-gray-700">Gmail API</strong></>,
                    <>Create <strong className="text-gray-700">OAuth 2.0 credentials</strong> (Web Application)</>,
                    <>Add callback URL as redirect URI</>,
                    <>Copy Client ID &amp; Secret to <code className="bg-gray-100 px-1 rounded font-mono">.env.local</code></>,
                    <>Restart the dev server</>,
                  ].map((step, i) => (
                    <li key={i} className="flex gap-2"><span className="text-gray-400 shrink-0">{i + 1}.</span>{step}</li>
                  ))}
                </ol>
              </div>
            ) : (
              <a href="/api/gmail/auth" className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm">
                <Mail size={15} />
                Connect Gmail Account
              </a>
            )}
          </div>
        </div>

        {/* Groq AI Card */}
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-purple-50 rounded-lg flex items-center justify-center">
                <Bot size={18} className="text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 text-sm">Groq AI <span className="text-xs font-normal text-gray-400">(Free)</span></h3>
                <p className="text-xs text-gray-500 mt-0.5">Powers AI email generation — completely free</p>
              </div>
            </div>
            {status?.hasGroqKey && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-semibold">
                <span className="w-1.5 h-1.5 bg-purple-500 rounded-full" />
                Active
              </span>
            )}
          </div>
          <div className="p-5">
            {status?.hasGroqKey ? (
              <div className="flex items-center gap-2 text-sm text-green-700">
                <CheckCircle2 size={16} className="text-green-500" />
                Groq API key configured. AI generation is active.
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-3 bg-purple-50 border border-purple-100 rounded-lg">
                  <p className="font-semibold text-purple-900 text-xs mb-0.5">Add your free Groq API key</p>
                  <p className="text-xs text-purple-600">Groq is 100% free — no credit card needed.</p>
                </div>
                <ol className="space-y-1.5 text-xs text-gray-500">
                  <li className="flex gap-2"><span className="text-gray-400 shrink-0">1.</span>Go to <strong className="text-gray-700">console.groq.com</strong> and sign up</li>
                  <li className="flex gap-2"><span className="text-gray-400 shrink-0">2.</span>Create an API key</li>
                  <li className="flex gap-2"><span className="text-gray-400 shrink-0">3.</span>Add <code className="bg-gray-100 px-1 rounded font-mono">GROQ_API_KEY=your-key</code> to <code className="bg-gray-100 px-1 rounded font-mono">.env.local</code></li>
                  <li className="flex gap-2"><span className="text-gray-400 shrink-0">4.</span>Restart the dev server</li>
                </ol>
              </div>
            )}
          </div>
        </div>

        {/* Email Tracking Card */}
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-3">
            <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center">
              <Activity size={18} className="text-green-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 text-sm">Email Tracking</h3>
              <p className="text-xs text-gray-500 mt-0.5">Automatically enabled for all campaigns</p>
            </div>
          </div>
          <div className="p-5 space-y-3">
            {[
              { Icon: CheckCircle2, color: "text-green-500", label: "Open tracking", desc: "Via invisible tracking pixel" },
              { Icon: Zap, color: "text-blue-500", label: "Reply tracking", desc: "Manually mark replied in campaign view" },
              { Icon: Zap, color: "text-blue-500", label: "Send history", desc: "All emails logged with timestamps" },
            ].map(({ Icon, color, label, desc }) => (
              <div key={label} className="flex items-start gap-3">
                <Icon size={16} className={`${color} shrink-0 mt-0.5`} />
                <div>
                  <p className="text-sm font-medium text-gray-700">{label}</p>
                  <p className="text-xs text-gray-400">{desc}</p>
                </div>
              </div>
            ))}
            <p className="text-xs text-gray-400 pt-2 border-t border-gray-100">
              Open tracking requires the recipient&apos;s email client to load images.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-gray-400 text-sm">Loading...</div>}>
      <SettingsContent />
    </Suspense>
  );
}
