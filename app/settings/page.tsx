"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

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
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </div>
          <p className="text-green-800 font-medium text-sm">Gmail connected successfully!</p>
        </div>
      )}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3">
          <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center shrink-0">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </div>
          <p className="text-red-800 text-sm">
            {error === "gmail_denied" ? "Access denied by Google" : error === "oauth_failed" ? "OAuth authentication failed" : error}
          </p>
        </div>
      )}

      <div className="space-y-5">
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-red-50 rounded-lg flex items-center justify-center">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 text-sm">Gmail Account</h3>
                <p className="text-xs text-gray-500 mt-0.5">Connect your Gmail to send cold emails</p>
              </div>
            </div>
            {status?.connected && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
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
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#374151" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                      <polyline points="22,6 12,13 2,6"/>
                    </svg>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{status.email}</p>
                    <p className="text-xs text-gray-500">Sending emails from this address</p>
                  </div>
                </div>
                <button onClick={disconnect} disabled={disconnecting}
                  className="px-4 py-2 border border-red-200 text-red-600 rounded-lg text-sm hover:bg-red-50 transition-colors disabled:opacity-50">
                  {disconnecting ? "Disconnecting..." : "Disconnect Gmail"}
                </button>
              </div>
            ) : (
              <div>
                {!status?.configured ? (
                  <div className="space-y-4">
                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                      <p className="font-semibold text-amber-900 text-sm mb-2">Setup required</p>
                      <p className="text-xs text-amber-700 mb-2">Add these to your <code className="bg-amber-100 px-1 rounded font-mono">.env.local</code> file:</p>
                      <pre className="text-xs bg-amber-100 border border-amber-200 p-3 rounded-lg overflow-auto font-mono text-amber-900 leading-relaxed">
{`GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REDIRECT_URI=http://localhost:3000/api/gmail/callback`}
                      </pre>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">How to get credentials</p>
                      <ol className="space-y-1.5 text-xs text-gray-500">
                        <li className="flex gap-2"><span className="text-gray-400 shrink-0">1.</span> Go to <strong className="text-gray-700">console.cloud.google.com</strong></li>
                        <li className="flex gap-2"><span className="text-gray-400 shrink-0">2.</span> Create a new project</li>
                        <li className="flex gap-2"><span className="text-gray-400 shrink-0">3.</span> Enable the <strong className="text-gray-700">Gmail API</strong></li>
                        <li className="flex gap-2"><span className="text-gray-400 shrink-0">4.</span> Create <strong className="text-gray-700">OAuth 2.0 credentials</strong> (Web Application)</li>
                        <li className="flex gap-2"><span className="text-gray-400 shrink-0">5.</span> Add <code className="bg-gray-100 px-1 rounded font-mono">http://localhost:3000/api/gmail/callback</code> as redirect URI</li>
                        <li className="flex gap-2"><span className="text-gray-400 shrink-0">6.</span> Copy Client ID and Secret to <code className="bg-gray-100 px-1 rounded font-mono">.env.local</code></li>
                        <li className="flex gap-2"><span className="text-gray-400 shrink-0">7.</span> Restart the dev server</li>
                      </ol>
                    </div>
                  </div>
                ) : (
                  <a href="/api/gmail/auth" className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                      <polyline points="22,6 12,13 2,6"/>
                    </svg>
                    Connect Gmail Account
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-purple-50 rounded-lg flex items-center justify-center">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9333ea" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2z"/>
                  <circle cx="7.5" cy="14.5" r="1.5"/><circle cx="16.5" cy="14.5" r="1.5"/>
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 text-sm">Groq AI <span className="text-xs font-normal text-gray-400">(Free)</span></h3>
                <p className="text-xs text-gray-500 mt-0.5">Powers AI email generation — completely free</p>
              </div>
            </div>
            {status?.hasGroqKey && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                <span className="w-1.5 h-1.5 bg-purple-500 rounded-full" />
                Active
              </span>
            )}
          </div>

          <div className="p-5">
            {status?.hasGroqKey ? (
              <div className="flex items-center gap-2 text-sm text-green-700">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                Groq API key configured. AI generation is active.
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-3 bg-purple-50 border border-purple-100 rounded-lg">
                  <p className="font-semibold text-purple-900 text-xs mb-0.5">Add your free Groq API key</p>
                  <p className="text-xs text-purple-600">Groq is 100% free — no credit card needed.</p>
                </div>
                <ol className="space-y-1.5 text-xs text-gray-500">
                  <li className="flex gap-2"><span className="text-gray-400 shrink-0">1.</span> Go to <strong className="text-gray-700">console.groq.com</strong> and sign up for free</li>
                  <li className="flex gap-2"><span className="text-gray-400 shrink-0">2.</span> Create an API key</li>
                  <li className="flex gap-2"><span className="text-gray-400 shrink-0">3.</span> Add to <code className="bg-gray-100 px-1 rounded font-mono">.env.local</code>: <code className="bg-gray-100 px-1 rounded font-mono">GROQ_API_KEY=your-key</code></li>
                  <li className="flex gap-2"><span className="text-gray-400 shrink-0">4.</span> Restart the dev server</li>
                </ol>
                <p className="text-xs text-gray-400">Without a Groq key, a basic template is used instead.</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center gap-3">
            <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 text-sm">Email Tracking</h3>
              <p className="text-xs text-gray-500 mt-0.5">Automatically enabled for all campaigns</p>
            </div>
          </div>
          <div className="p-5 space-y-3">
            {[
              { icon: "✓", color: "text-green-600 bg-green-50", label: "Open tracking", desc: "Via invisible tracking pixel" },
              { icon: "●", color: "text-blue-500 bg-blue-50", label: "Reply tracking", desc: "Manually mark replied in campaign view" },
              { icon: "●", color: "text-blue-500 bg-blue-50", label: "Send history", desc: "All emails logged with timestamps" },
            ].map(item => (
              <div key={item.label} className="flex items-start gap-3">
                <span className={`w-5 h-5 rounded flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${item.color}`}>{item.icon}</span>
                <div>
                  <p className="text-sm font-medium text-gray-700">{item.label}</p>
                  <p className="text-xs text-gray-400">{item.desc}</p>
                </div>
              </div>
            ))}
            <p className="text-xs text-gray-400 pt-1 border-t border-gray-100">Note: Open tracking requires your recipient's email client to load images.</p>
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
