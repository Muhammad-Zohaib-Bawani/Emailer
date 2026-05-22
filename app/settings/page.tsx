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
        <h2 className="text-2xl font-bold text-gray-900">Settings</h2>
        <p className="text-gray-500 text-sm mt-1">Configure Gmail and AI integrations</p>
      </div>

      {success === "gmail_connected" && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl text-green-800 font-medium">
          ✅ Gmail connected successfully!
        </div>
      )}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-800">
          ❌ Error: {error === "gmail_denied" ? "Access denied" : error === "oauth_failed" ? "OAuth failed" : error}
        </div>
      )}

      <div className="space-y-6">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="font-semibold text-gray-900">Gmail Account</h3>
              <p className="text-sm text-gray-500 mt-0.5">Connect your Gmail to send cold emails</p>
            </div>
            {status?.connected && (
              <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">Connected</span>
            )}
          </div>

          {status?.connected ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <span className="text-2xl">✉️</span>
                <div>
                  <p className="font-medium text-gray-900">{status.email}</p>
                  <p className="text-xs text-gray-500">Sending emails from this address</p>
                </div>
              </div>
              <button onClick={disconnect} disabled={disconnecting} className="px-4 py-2 border border-red-200 text-red-600 rounded-lg text-sm hover:bg-red-50 transition-colors">
                {disconnecting ? "Disconnecting..." : "Disconnect Gmail"}
              </button>
            </div>
          ) : (
            <div>
              {!status?.configured ? (
                <div className="space-y-4">
                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800">
                    <p className="font-medium mb-2">Setup required</p>
                    <p>Add these to your <code className="bg-amber-100 px-1 rounded">.env.local</code> file:</p>
                    <pre className="mt-2 text-xs bg-amber-100 p-2 rounded overflow-auto">
{`GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REDIRECT_URI=http://localhost:3000/api/gmail/callback`}
                    </pre>
                  </div>
                  <div className="text-sm text-gray-600 space-y-2">
                    <p className="font-medium">How to get credentials:</p>
                    <ol className="list-decimal list-inside space-y-1 text-gray-500">
                      <li>Go to <strong>console.cloud.google.com</strong></li>
                      <li>Create a new project</li>
                      <li>Enable the <strong>Gmail API</strong></li>
                      <li>Create <strong>OAuth 2.0 credentials</strong> (Web Application)</li>
                      <li>Add <code className="bg-gray-100 px-1 rounded text-xs">http://localhost:3000/api/gmail/callback</code> as redirect URI</li>
                      <li>Copy Client ID and Secret to <code className="bg-gray-100 px-1 rounded text-xs">.env.local</code></li>
                      <li>Restart the dev server</li>
                    </ol>
                  </div>
                </div>
              ) : (
                <a href="/api/gmail/auth" className="inline-block px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
                  Connect Gmail Account
                </a>
              )}
            </div>
          )}
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="font-semibold text-gray-900">Groq AI (Free)</h3>
              <p className="text-sm text-gray-500 mt-0.5">Powers AI email generation — completely free</p>
            </div>
            {status?.hasGroqKey && (
              <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">Active</span>
            )}
          </div>

          {status?.hasGroqKey ? (
            <p className="text-sm text-green-700">✅ Groq API key is configured. AI generation is active.</p>
          ) : (
            <div className="space-y-3">
              <div className="p-4 bg-blue-50 border border-blue-100 rounded-lg text-sm text-blue-800">
                <p className="font-medium mb-1">Add your free Groq API key</p>
                <p className="text-blue-600">Groq is 100% free — no credit card needed.</p>
              </div>
              <div className="text-sm text-gray-600 space-y-1">
                <ol className="list-decimal list-inside space-y-1 text-gray-500">
                  <li>Go to <strong>console.groq.com</strong> and sign up for free</li>
                  <li>Create an API key</li>
                  <li>Add to <code className="bg-gray-100 px-1 rounded text-xs">.env.local</code>: <code className="bg-gray-100 px-1 rounded text-xs">GROQ_API_KEY=your-key</code></li>
                  <li>Restart the dev server</li>
                </ol>
              </div>
              <p className="text-xs text-gray-400">Without a Groq key, a basic template is used instead.</p>
            </div>
          )}
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h3 className="font-semibold text-gray-900 mb-3">Email Tracking</h3>
          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <span className="text-green-500">✅</span>
              <span><strong>Open tracking</strong> — via invisible tracking pixel</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-blue-500">🔵</span>
              <span><strong>Reply tracking</strong> — manually mark replied in campaign view</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-blue-500">🔵</span>
              <span><strong>Send history</strong> — all emails logged with timestamps</span>
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-3">Note: Open tracking requires that your email client loads images (some block tracking pixels).</p>
        </div>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-gray-400">Loading...</div>}>
      <SettingsContent />
    </Suspense>
  );
}
