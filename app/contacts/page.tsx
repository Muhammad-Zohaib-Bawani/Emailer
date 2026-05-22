"use client";

import { useEffect, useState, useRef } from "react";

type Contact = {
  id: number;
  email: string;
  name: string | null;
  niche: string | null;
  company: string | null;
  data: string;
  created_at: string;
};

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editContact, setEditContact] = useState<Contact | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const fileRef = useRef<HTMLInputElement>(null);

  const form = {
    email: useState(""),
    name: useState(""),
    niche: useState(""),
    company: useState(""),
  };

  async function loadContacts() {
    setLoading(true);
    const res = await fetch("/api/contacts");
    setContacts(await res.json());
    setLoading(false);
  }

  useEffect(() => { loadContacts(); }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      email: form.email[0],
      name: form.name[0] || null,
      niche: form.niche[0] || null,
      company: form.company[0] || null,
    };

    if (editContact) {
      await fetch(`/api/contacts/${editContact.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    } else {
      const res = await fetch("/api/contacts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!res.ok) { alert((await res.json()).error); return; }
    }

    resetForm();
    loadContacts();
  }

  function resetForm() {
    form.email[1](""); form.name[1](""); form.niche[1](""); form.company[1]("");
    setShowForm(false); setEditContact(null);
  }

  function startEdit(c: Contact) {
    form.email[1](c.email); form.name[1](c.name ?? ""); form.niche[1](c.niche ?? ""); form.company[1](c.company ?? "");
    setEditContact(c); setShowForm(true);
  }

  async function deleteContact(id: number) {
    if (!confirm("Delete this contact?")) return;
    await fetch(`/api/contacts/${id}`, { method: "DELETE" });
    loadContacts();
  }

  async function handleCSVImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const lines = text.trim().split("\n");
    const headers = lines[0].split(",").map(h => h.trim().toLowerCase().replace(/"/g, ""));
    const rows = lines.slice(1).map(line => {
      const values = line.split(",").map(v => v.trim().replace(/"/g, ""));
      const row: Record<string, string> = {};
      headers.forEach((h, i) => { row[h] = values[i] || ""; });
      return row;
    }).filter(r => r.email);

    const contacts = rows.map(r => ({
      email: r.email,
      name: r.name || r["full name"] || null,
      niche: r.niche || r.industry || null,
      company: r.company || r["company name"] || null,
      data: {},
    }));

    const res = await fetch("/api/contacts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: contacts[0]?.email, contacts }),
    });
    const result = await res.json();
    alert(`Imported ${result.inserted} contacts`);
    loadContacts();
    if (fileRef.current) fileRef.current.value = "";
  }

  const filtered = contacts.filter(c =>
    !search || c.email.includes(search) || (c.name ?? "").toLowerCase().includes(search.toLowerCase()) || (c.niche ?? "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Contacts</h2>
          <p className="text-gray-500 text-sm mt-1">{contacts.length} total contacts</p>
        </div>
        <div className="flex gap-3">
          <label className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 cursor-pointer transition-colors">
            Import CSV
            <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handleCSVImport} />
          </label>
          <button onClick={() => { resetForm(); setShowForm(true); }} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
            + Add Contact
          </button>
        </div>
      </div>

      {showForm && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
          <h3 className="font-semibold text-gray-900 mb-4">{editContact ? "Edit Contact" : "Add Contact"}</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
              <input required type="email" value={form.email[0]} onChange={e => form.email[1](e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input type="text" value={form.name[0]} onChange={e => form.name[1](e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Niche / Industry</label>
              <input type="text" value={form.niche[0]} onChange={e => form.niche[1](e.target.value)} placeholder="e.g. SaaS, E-commerce, Real Estate" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Company</label>
              <input type="text" value={form.company[0]} onChange={e => form.company[1](e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="col-span-2 flex gap-3">
              <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">
                {editContact ? "Save Changes" : "Add Contact"}
              </button>
              <button type="button" onClick={resetForm} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <input
            type="text"
            placeholder="Search contacts..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full max-w-sm border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        {loading ? (
          <div className="p-8 text-center text-gray-400">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-gray-400">
            {search ? "No contacts match your search" : "No contacts yet. Add one or import a CSV."}
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Email</th>
                <th className="text-left px-4 py-3 font-medium">Name</th>
                <th className="text-left px-4 py-3 font-medium">Niche</th>
                <th className="text-left px-4 py-3 font-medium">Company</th>
                <th className="text-left px-4 py-3 font-medium">Added</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(c => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{c.email}</td>
                  <td className="px-4 py-3 text-gray-600">{c.name ?? "—"}</td>
                  <td className="px-4 py-3">
                    {c.niche ? <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs">{c.niche}</span> : "—"}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{c.company ?? "—"}</td>
                  <td className="px-4 py-3 text-gray-400">{c.created_at.split("T")[0]}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => startEdit(c)} className="text-blue-600 hover:underline text-xs mr-3">Edit</button>
                    <button onClick={() => deleteContact(c.id)} className="text-red-500 hover:underline text-xs">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
