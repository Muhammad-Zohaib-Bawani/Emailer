"use client";

import { useEffect, useState, useRef } from "react";
import { Upload, UserPlus, Search, Loader2, Pencil, Trash2, Users, X } from "lucide-react";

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

  const avatarColors = [
    "bg-blue-100 text-blue-700",
    "bg-purple-100 text-purple-700",
    "bg-green-100 text-green-700",
    "bg-orange-100 text-orange-700",
    "bg-rose-100 text-rose-700",
    "bg-teal-100 text-teal-700",
  ];

  return (
    <div className="p-8 max-w-6xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Contacts</h2>
          <p className="text-gray-500 text-sm mt-1">{contacts.length} total contact{contacts.length !== 1 ? "s" : ""}</p>
        </div>
        <div className="flex gap-2.5">
          <label className="inline-flex items-center gap-2 px-4 py-2 border border-gray-200 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-50 cursor-pointer transition-colors">
            <Upload size={15} />
            Import CSV
            <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handleCSVImport} />
          </label>
          <button
            onClick={() => { resetForm(); setShowForm(true); }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm"
          >
            <UserPlus size={15} />
            Add Contact
          </button>
        </div>
      </div>

      {showForm && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-semibold text-gray-900">{editContact ? "Edit Contact" : "Add New Contact"}</h3>
            <button onClick={resetForm} className="text-gray-400 hover:text-gray-600 transition-colors">
              <X size={18} />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
            {[
              { label: "Email *", type: "email", state: form.email, required: true, placeholder: "" },
              { label: "Name", type: "text", state: form.name, required: false, placeholder: "" },
              { label: "Niche / Industry", type: "text", state: form.niche, required: false, placeholder: "e.g. SaaS, E-commerce" },
              { label: "Company", type: "text", state: form.company, required: false, placeholder: "" },
            ].map(({ label, type, state, required, placeholder }) => (
              <div key={label}>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">{label}</label>
                <input
                  required={required}
                  type={type}
                  value={state[0]}
                  onChange={e => state[1](e.target.value)}
                  placeholder={placeholder}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>
            ))}
            <div className="col-span-2 flex gap-2.5 pt-1 border-t border-gray-100">
              <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors">
                {editContact ? "Save Changes" : "Add Contact"}
              </button>
              <button type="button" onClick={resetForm} className="px-4 py-2 border border-gray-200 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-gray-100 flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search contacts..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>
          {search && <span className="text-xs text-gray-500">{filtered.length} result{filtered.length !== 1 ? "s" : ""}</span>}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16 text-gray-400 gap-2">
            <Loader2 size={18} className="animate-spin" />
            <span className="text-sm">Loading contacts...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <Users size={32} className="text-gray-300 mx-auto mb-3" />
            <p className="text-sm text-gray-400">
              {search ? "No contacts match your search" : "No contacts yet. Add one or import a CSV."}
            </p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Contact</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Niche</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Company</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Added</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((c, i) => (
                <tr key={c.id} className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${avatarColors[i % avatarColors.length]}`}>
                        {(c.name ?? c.email)[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {c.name ?? <span className="text-gray-400 font-normal italic">No name</span>}
                        </p>
                        <p className="text-xs text-gray-400">{c.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {c.niche
                      ? <span className="px-2.5 py-0.5 bg-blue-50 text-blue-700 rounded-full text-xs font-medium border border-blue-100">{c.niche}</span>
                      : <span className="text-gray-300">—</span>}
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-sm">{c.company ?? <span className="text-gray-300">—</span>}</td>
                  <td className="px-4 py-3 text-gray-400 text-xs">{c.created_at.split("T")[0]}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => startEdit(c)} className="inline-flex items-center gap-1 px-2.5 py-1.5 text-blue-500 hover:bg-blue-50 rounded-lg text-xs font-medium transition-colors">
                        <Pencil size={12} /> Edit
                      </button>
                      <button onClick={() => deleteContact(c.id)} className="inline-flex items-center gap-1 px-2.5 py-1.5 text-red-400 hover:bg-red-50 rounded-lg text-xs font-medium transition-colors">
                        <Trash2 size={12} /> Delete
                      </button>
                    </div>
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
