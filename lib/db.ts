import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const DB_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "emails.db");

if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

let db: Database.Database;

function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
    initSchema(db);
  }
  return db;
}

function initSchema(db: Database.Database) {
  db.exec(`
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

export const contactsDb = {
  getAll: () => getDb().prepare("SELECT * FROM contacts ORDER BY created_at DESC").all() as Contact[],
  getById: (id: number) => getDb().prepare("SELECT * FROM contacts WHERE id = ?").get(id) as Contact | undefined,
  create: (data: Omit<Contact, "id" | "created_at">) => {
    const stmt = getDb().prepare(
      "INSERT INTO contacts (email, name, niche, company, data) VALUES (@email, @name, @niche, @company, @data)"
    );
    return stmt.run(data);
  },
  update: (id: number, data: Partial<Omit<Contact, "id" | "created_at">>) => {
    const fields = Object.keys(data).map(k => `${k} = @${k}`).join(", ");
    return getDb().prepare(`UPDATE contacts SET ${fields} WHERE id = @id`).run({ ...data, id });
  },
  delete: (id: number) => getDb().prepare("DELETE FROM contacts WHERE id = ?").run(id),
  bulkInsert: (contacts: Omit<Contact, "id" | "created_at">[]) => {
    const stmt = getDb().prepare(
      "INSERT OR IGNORE INTO contacts (email, name, niche, company, data) VALUES (@email, @name, @niche, @company, @data)"
    );
    const tx = getDb().transaction((rows: typeof contacts) => {
      let inserted = 0;
      for (const row of rows) {
        const result = stmt.run(row);
        inserted += result.changes;
      }
      return inserted;
    });
    return tx(contacts);
  },
  count: () => (getDb().prepare("SELECT COUNT(*) as count FROM contacts").get() as { count: number }).count,
};

export const campaignsDb = {
  getAll: () => getDb().prepare("SELECT * FROM campaigns ORDER BY created_at DESC").all() as Campaign[],
  getById: (id: number) => getDb().prepare("SELECT * FROM campaigns WHERE id = ?").get(id) as Campaign | undefined,
  create: (data: Omit<Campaign, "id" | "created_at" | "sent_at">) => {
    const stmt = getDb().prepare(
      "INSERT INTO campaigns (name, subject, body, niche, status) VALUES (@name, @subject, @body, @niche, @status)"
    );
    return stmt.run(data);
  },
  update: (id: number, data: Partial<Omit<Campaign, "id" | "created_at">>) => {
    const fields = Object.keys(data).map(k => `${k} = @${k}`).join(", ");
    return getDb().prepare(`UPDATE campaigns SET ${fields} WHERE id = @id`).run({ ...data, id });
  },
  delete: (id: number) => getDb().prepare("DELETE FROM campaigns WHERE id = ?").run(id),
};

export const logsDb = {
  getByCampaign: (campaignId: number) =>
    getDb().prepare("SELECT * FROM email_logs WHERE campaign_id = ? ORDER BY sent_at DESC").all(campaignId) as EmailLog[],
  create: (data: Omit<EmailLog, "id">) => {
    const stmt = getDb().prepare(
      "INSERT INTO email_logs (campaign_id, contact_id, email, status, sent_at, opened_at, replied, error) VALUES (@campaign_id, @contact_id, @email, @status, @sent_at, @opened_at, @replied, @error)"
    );
    return stmt.run(data);
  },
  updateStatus: (id: number, status: string, extra?: { sent_at?: string; error?: string }) =>
    getDb().prepare("UPDATE email_logs SET status = @status, sent_at = @sent_at, error = @error WHERE id = @id").run({
      id, status,
      sent_at: extra?.sent_at ?? null,
      error: extra?.error ?? null,
    }),
  markOpened: (id: number) =>
    getDb().prepare("UPDATE email_logs SET opened_at = datetime('now'), status = 'opened' WHERE id = ? AND opened_at IS NULL").run(id),
  markReplied: (id: number) =>
    getDb().prepare("UPDATE email_logs SET replied = 1 WHERE id = ?").run(id),
  getById: (id: number) => getDb().prepare("SELECT * FROM email_logs WHERE id = ?").get(id) as EmailLog | undefined,
  stats: () => getDb().prepare(`
    SELECT
      COUNT(*) as total_sent,
      SUM(CASE WHEN status = 'opened' OR opened_at IS NOT NULL THEN 1 ELSE 0 END) as total_opened,
      SUM(replied) as total_replied,
      SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) as total_failed
    FROM email_logs WHERE status != 'pending'
  `).get() as { total_sent: number; total_opened: number; total_replied: number; total_failed: number },
};

export const settingsDb = {
  get: (key: string) => {
    const row = getDb().prepare("SELECT value FROM settings WHERE key = ?").get(key) as { value: string } | undefined;
    return row?.value ?? null;
  },
  set: (key: string, value: string) =>
    getDb().prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)").run(key, value),
  delete: (key: string) => getDb().prepare("DELETE FROM settings WHERE key = ?").run(key),
};
