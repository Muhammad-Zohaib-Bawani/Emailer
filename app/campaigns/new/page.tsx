"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NewCampaignPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [niche, setNiche] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [aiContext, setAiContext] = useState("");
  const [senderName, setSenderName] = useState("Oliver Hall");
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [improveInstr, setImproveInstr] = useState("");

  async function generateWithAI() {
    if (!niche) { alert("Enter a niche first"); return; }
    setGenerating(true);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          niche,
          senderName,
          senderEmail: "oliverhall451@gmail.com",
          customContext: aiContext,
        }),
      });
      const data = await res.json();
      if (data.error) { alert(data.error); return; }
      setSubject(data.subject);
      setBody(data.body);
    } finally {
      setGenerating(false);
    }
  }

  async function improveWithAI() {
    if (!subject || !body) { alert("Write an email first"); return; }
    if (!improveInstr) { alert("Enter improvement instructions"); return; }
    setGenerating(true);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "improve", subject, body, instruction: improveInstr }),
      });
      const data = await res.json();
      if (data.error) { alert(data.error); return; }
      setSubject(data.subject);
      setBody(data.body);
      setImproveInstr("");
    } finally {
      setGenerating(false);
    }
  }

  async function saveCampaign(status: "draft" | "ready") {
    if (!name || !subject || !body) { alert("Fill in all required fields"); return; }
    setSaving(true);
    try {
      const res = await fetch("/api/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, subject, body, niche: niche || null, status: "draft" }),
      });
      const data = await res.json();
      if (data.error) { alert(data.error); return; }
      if (status === "ready") {
        router.push(`/campaigns/${data.id}`);
      } else {
        router.push("/campaigns");
      }
    } finally {
      setSaving(false);
    }
  }

  const variables = ["{{name}}", "{{email}}", "{{company}}", "{{niche}}"];

  return (
    <div className="p-8 max-w-4xl">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">New Campaign</h2>
        <p className="text-gray-500 text-sm mt-1">Use AI to generate a personalized cold email</p>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-5">
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h3 className="font-semibold text-gray-900 mb-4">Campaign Details</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Campaign Name *</label>
                <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. SaaS Outreach May 2025" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Target Niche</label>
                <input value={niche} onChange={e => setNiche(e.target.value)} placeholder="e.g. SaaS, E-commerce, Restaurants" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Your Name</label>
                <input value={senderName} onChange={e => setSenderName(e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">Email Content</h3>
              <button
                onClick={generateWithAI}
                disabled={generating}
                className="px-3 py-1.5 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 disabled:opacity-50 transition-colors flex items-center gap-2"
              >
                {generating ? "Generating..." : "✨ Generate with AI"}
              </button>
            </div>

            <div className="mb-3 flex flex-wrap gap-2">
              <span className="text-xs text-gray-500">Variables:</span>
              {variables.map(v => (
                <button key={v} onClick={() => setBody(b => b + v)} className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs hover:bg-gray-200 font-mono">
                  {v}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Subject Line *</label>
                <input value={subject} onChange={e => setSubject(e.target.value)} placeholder="Email subject..." className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email Body *</label>
                <textarea
                  value={body}
                  onChange={e => setBody(e.target.value)}
                  rows={12}
                  placeholder="Write your email here, or click 'Generate with AI'..."
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none font-mono"
                />
              </div>
            </div>
          </div>

          {body && (
            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <h3 className="font-semibold text-gray-900 mb-3">Improve with AI</h3>
              <div className="flex gap-3">
                <input
                  value={improveInstr}
                  onChange={e => setImproveInstr(e.target.value)}
                  placeholder="e.g. Make it shorter, more casual, add urgency..."
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button onClick={improveWithAI} disabled={generating} className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 disabled:opacity-50 transition-colors">
                  Improve
                </button>
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <button onClick={() => saveCampaign("draft")} disabled={saving} className="px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 disabled:opacity-50">
              Save as Draft
            </button>
            <button onClick={() => saveCampaign("ready")} disabled={saving} className="px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
              Save & Review →
            </button>
          </div>
        </div>

        <div className="space-y-5">
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h3 className="font-semibold text-gray-900 mb-3">AI Context</h3>
            <p className="text-xs text-gray-500 mb-2">Give AI more context about your service to write a better email:</p>
            <textarea
              value={aiContext}
              onChange={e => setAiContext(e.target.value)}
              rows={5}
              placeholder="e.g. I'm a web developer specializing in Shopify stores. I help e-commerce businesses improve conversion rates..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
            <h3 className="font-semibold text-blue-900 text-sm mb-2">💡 Tips</h3>
            <ul className="text-xs text-blue-800 space-y-1.5">
              <li>• Use <code className="bg-blue-100 px-1 rounded">{"{{name}}"}</code> to personalize with contact's name</li>
              <li>• Use <code className="bg-blue-100 px-1 rounded">{"{{company}}"}</code> to include their company</li>
              <li>• Keep emails under 150 words for best results</li>
              <li>• Add a simple, low-commitment CTA</li>
            </ul>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <h3 className="font-semibold text-gray-900 text-sm mb-2">AI Model</h3>
            <p className="text-xs text-gray-500">
              Using <span className="font-medium text-gray-700">Groq (llama-3.1-8b-instant)</span> — 100% free.
              Add your <code className="bg-gray-100 px-1 rounded text-xs">GROQ_API_KEY</code> in Settings to enable.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
