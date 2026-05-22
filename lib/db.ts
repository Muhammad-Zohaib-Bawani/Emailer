import { createClient } from "@libsql/client";
import fs from "fs";
import path from "path";

const client = createClient({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

function parseCSV(content: string): string[][] {
  const rows: string[][] = [];
  let current: string[] = [];
  let field = "";
  let inQuotes = false;
  let i = 0;

  while (i < content.length) {
    const ch = content[i];
    if (inQuotes) {
      if (ch === '"' && content[i + 1] === '"') {
        field += '"';
        i += 2;
      } else if (ch === '"') {
        inQuotes = false;
        i++;
      } else {
        field += ch;
        i++;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
        i++;
      } else if (ch === ',') {
        current.push(field);
        field = "";
        i++;
      } else if (ch === '\n') {
        current.push(field);
        field = "";
        rows.push(current);
        current = [];
        i++;
      } else if (ch === '\r') {
        i++;
      } else {
        field += ch;
        i++;
      }
    }
  }
  if (field || current.length > 0) {
    current.push(field);
    rows.push(current);
  }
  return rows;
}

async function seedCSVContacts() {
  const csvPath = path.join(process.cwd(), "public", "bark UK old - Sheet1.csv");
  if (!fs.existsSync(csvPath)) return;

  const countResult = await client.execute("SELECT COUNT(*) as count FROM contacts");
  const existing = Number(countResult.rows[0]["count"]);
  if (existing > 0) return;

  const content = fs.readFileSync(csvPath, "utf-8");
  const rows = parseCSV(content);

  // Row 0 is blank, row 1 is header — skip both
  const dataRows = rows.slice(2);

  const stmts = dataRows
    .filter(row => row.length >= 3 && row[2] && row[2].includes("@"))
    .map(row => ({
      sql: "INSERT OR IGNORE INTO contacts (email, name, niche, company, data) VALUES (?, ?, ?, ?, ?)",
      args: [
        row[2].trim(),
        row[1]?.trim() || null,
        row[4]?.trim() || null,
        null,
        JSON.stringify({
          region: row[0]?.trim() || null,
          phone: row[3]?.trim() || null,
          budget: row[5]?.trim() || null,
          location: row[6]?.trim() || null,
          service: row[4]?.trim() || null,
          details: row[7]?.trim() || null,
        }),
      ] as (string | null)[],
    }));

  if (stmts.length > 0) {
    await client.batch(stmts, "write");
  }
}

let initPromise: Promise<void> | null = null;

async function init() {
  if (!initPromise) {
    initPromise = (async () => {
      await client.executeMultiple(`
        PRAGMA foreign_keys = ON;

        CREATE TABLE IF NOT EXISTS contacts (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          email TEXT NOT NULL UNIQUE,
          name TEXT,
          niche TEXT,
          company TEXT,
          data TEXT DEFAULT '{}',
          created_at TEXT DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS campaigns (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          subject TEXT NOT NULL,
          body TEXT NOT NULL,
          niche TEXT,
          status TEXT DEFAULT 'draft',
          created_at TEXT DEFAULT (datetime('now')),
          sent_at TEXT
        );

        CREATE TABLE IF NOT EXISTS email_logs (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          campaign_id INTEGER NOT NULL,
          contact_id INTEGER NOT NULL,
          email TEXT NOT NULL,
          status TEXT DEFAULT 'pending',
          sent_at TEXT,
          opened_at TEXT,
          replied INTEGER DEFAULT 0,
          error TEXT,
          FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
          FOREIGN KEY (contact_id) REFERENCES contacts(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS settings (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        );
      `);
      await seedCSVContacts();
    })();
  }
  await initPromise;
}

export type Contact = {
  id: number;
  email: string;
  name: string | null;
  niche: string | null;
  company: string | null;
  data: string;
  created_at: string;
};

export type Campaign = {
  id: number;
  name: string;
  subject: string;
  body: string;
  niche: string | null;
  status: string;
  created_at: string;
  sent_at: string | null;
};

export type EmailLog = {
  id: number;
  campaign_id: number;
  contact_id: number;
  email: string;
  status: string;
  sent_at: string | null;
  opened_at: string | null;
  replied: number;
  error: string | null;
};

function num(v: unknown): number { return Number(v); }

export const contactsDb = {
  getAll: async (): Promise<Contact[]> => {
    await init();
    const r = await client.execute("SELECT * FROM contacts ORDER BY created_at DESC");
    return r.rows as unknown as Contact[];
  },

  getById: async (id: number): Promise<Contact | undefined> => {
    await init();
    const r = await client.execute({ sql: "SELECT * FROM contacts WHERE id = ?", args: [id] });
    return r.rows[0] as unknown as Contact | undefined;
  },

  create: async (data: Omit<Contact, "id" | "created_at">): Promise<{ lastInsertRowid: number }> => {
    await init();
    const r = await client.execute({
      sql: "INSERT INTO contacts (email, name, niche, company, data) VALUES (?, ?, ?, ?, ?)",
      args: [data.email, data.name, data.niche, data.company, data.data],
    });
    return { lastInsertRowid: num(r.lastInsertRowid) };
  },

  update: async (id: number, data: Partial<Omit<Contact, "id" | "created_at">>) => {
    await init();
    const keys = Object.keys(data);
    if (!keys.length) return;
    const fields = keys.map(k => `${k} = ?`).join(", ");
    await client.execute({
      sql: `UPDATE contacts SET ${fields} WHERE id = ?`,
      args: [...Object.values(data), id],
    });
  },

  delete: async (id: number) => {
    await init();
    await client.execute({ sql: "DELETE FROM contacts WHERE id = ?", args: [id] });
  },

  bulkInsert: async (contacts: Omit<Contact, "id" | "created_at">[]): Promise<number> => {
    await init();
    if (!contacts.length) return 0;
    const stmts = contacts.map(c => ({
      sql: "INSERT OR IGNORE INTO contacts (email, name, niche, company, data) VALUES (?, ?, ?, ?, ?)",
      args: [c.email, c.name, c.niche, c.company, c.data] as (string | null)[],
    }));
    const results = await client.batch(stmts, "write");
    return results.reduce((sum, r) => sum + r.rowsAffected, 0);
  },

  count: async (): Promise<number> => {
    await init();
    const r = await client.execute("SELECT COUNT(*) as count FROM contacts");
    return num(r.rows[0]["count"]);
  },
};

export const campaignsDb = {
  getAll: async (): Promise<Campaign[]> => {
    await init();
    const r = await client.execute("SELECT * FROM campaigns ORDER BY created_at DESC");
    return r.rows as unknown as Campaign[];
  },

  getById: async (id: number): Promise<Campaign | undefined> => {
    await init();
    const r = await client.execute({ sql: "SELECT * FROM campaigns WHERE id = ?", args: [id] });
    return r.rows[0] as unknown as Campaign | undefined;
  },

  create: async (data: Omit<Campaign, "id" | "created_at" | "sent_at">): Promise<{ lastInsertRowid: number }> => {
    await init();
    const r = await client.execute({
      sql: "INSERT INTO campaigns (name, subject, body, niche, status) VALUES (?, ?, ?, ?, ?)",
      args: [data.name, data.subject, data.body, data.niche, data.status],
    });
    return { lastInsertRowid: num(r.lastInsertRowid) };
  },

  update: async (id: number, data: Partial<Omit<Campaign, "id" | "created_at">>) => {
    await init();
    const keys = Object.keys(data);
    if (!keys.length) return;
    const fields = keys.map(k => `${k} = ?`).join(", ");
    await client.execute({
      sql: `UPDATE campaigns SET ${fields} WHERE id = ?`,
      args: [...Object.values(data), id],
    });
  },

  delete: async (id: number) => {
    await init();
    await client.execute({ sql: "DELETE FROM campaigns WHERE id = ?", args: [id] });
  },
};

export const logsDb = {
  getByCampaign: async (campaignId: number): Promise<EmailLog[]> => {
    await init();
    const r = await client.execute({
      sql: "SELECT * FROM email_logs WHERE campaign_id = ? ORDER BY sent_at DESC",
      args: [campaignId],
    });
    return r.rows as unknown as EmailLog[];
  },

  create: async (data: Omit<EmailLog, "id">): Promise<{ lastInsertRowid: number }> => {
    await init();
    const r = await client.execute({
      sql: "INSERT INTO email_logs (campaign_id, contact_id, email, status, sent_at, opened_at, replied, error) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      args: [data.campaign_id, data.contact_id, data.email, data.status, data.sent_at, data.opened_at, data.replied, data.error],
    });
    return { lastInsertRowid: num(r.lastInsertRowid) };
  },

  updateStatus: async (id: number, status: string, extra?: { sent_at?: string; error?: string }) => {
    await init();
    await client.execute({
      sql: "UPDATE email_logs SET status = ?, sent_at = ?, error = ? WHERE id = ?",
      args: [status, extra?.sent_at ?? null, extra?.error ?? null, id],
    });
  },

  markOpened: async (id: number) => {
    await init();
    await client.execute({
      sql: "UPDATE email_logs SET opened_at = datetime('now'), status = 'opened' WHERE id = ? AND opened_at IS NULL",
      args: [id],
    });
  },

  markReplied: async (id: number) => {
    await init();
    await client.execute({ sql: "UPDATE email_logs SET replied = 1 WHERE id = ?", args: [id] });
  },

  getById: async (id: number): Promise<EmailLog | undefined> => {
    await init();
    const r = await client.execute({ sql: "SELECT * FROM email_logs WHERE id = ?", args: [id] });
    return r.rows[0] as unknown as EmailLog | undefined;
  },

  stats: async (): Promise<{ total_sent: number; total_opened: number; total_replied: number; total_failed: number }> => {
    await init();
    const r = await client.execute(`
      SELECT
        COUNT(*) as total_sent,
        SUM(CASE WHEN status = 'opened' OR opened_at IS NOT NULL THEN 1 ELSE 0 END) as total_opened,
        SUM(replied) as total_replied,
        SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) as total_failed
      FROM email_logs WHERE status != 'pending'
    `);
    const row = r.rows[0];
    return {
      total_sent: num(row?.["total_sent"] ?? 0),
      total_opened: num(row?.["total_opened"] ?? 0),
      total_replied: num(row?.["total_replied"] ?? 0),
      total_failed: num(row?.["total_failed"] ?? 0),
    };
  },
};

export const settingsDb = {
  get: async (key: string): Promise<string | null> => {
    await init();
    const r = await client.execute({ sql: "SELECT value FROM settings WHERE key = ?", args: [key] });
    return r.rows[0] ? String(r.rows[0]["value"]) : null;
  },

  set: async (key: string, value: string) => {
    await init();
    await client.execute({
      sql: "INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)",
      args: [key, value],
    });
  },

  delete: async (key: string) => {
    await init();
    await client.execute({ sql: "DELETE FROM settings WHERE key = ?", args: [key] });
  },
};
