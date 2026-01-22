import Database from 'better-sqlite3';
import * as path from 'path';
import { app } from 'electron';

let db: Database.Database | null = null;

export function getDatabase(): Database.Database {
  if (!db) {
    const dbPath = path.join(app.getPath('userData'), 'ovo-data.db');
    db = new Database(dbPath);
    initializeTables();
  }
  return db;
}

function initializeTables(): void {
  if (!db) return;

  // 对话历史表
  db.exec(`
    CREATE TABLE IF NOT EXISTS conversations (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    )
  `);

  // 消息表
  db.exec(`
    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      emotion TEXT,
      timestamp INTEGER NOT NULL,
      FOREIGN KEY (conversation_id) REFERENCES conversations(id)
    )
  `);

  // 提醒表
  db.exec(`
    CREATE TABLE IF NOT EXISTS reminders (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      message TEXT,
      time INTEGER NOT NULL,
      repeat TEXT DEFAULT 'none',
      enabled INTEGER DEFAULT 1,
      created_at INTEGER NOT NULL
    )
  `);

  // 待办事项表
  db.exec(`
    CREATE TABLE IF NOT EXISTS todos (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      due_time INTEGER,
      completed INTEGER DEFAULT 0,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    )
  `);

  // 用户偏好表
  db.exec(`
    CREATE TABLE IF NOT EXISTS preferences (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )
  `);

  // 创建索引
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id);
    CREATE INDEX IF NOT EXISTS idx_reminders_time ON reminders(time);
    CREATE INDEX IF NOT EXISTS idx_todos_due_time ON todos(due_time);
  `);
}

// 对话相关操作
export const conversationOps = {
  create: (id: string, title: string): void => {
    const db = getDatabase();
    const now = Date.now();
    db.prepare(`
      INSERT INTO conversations (id, title, created_at, updated_at)
      VALUES (?, ?, ?, ?)
    `).run(id, title, now, now);
  },

  getAll: (): Array<{ id: string; title: string; created_at: number; updated_at: number }> => {
    const db = getDatabase();
    return db.prepare(`
      SELECT * FROM conversations ORDER BY updated_at DESC
    `).all() as Array<{ id: string; title: string; created_at: number; updated_at: number }>;
  },

  delete: (id: string): void => {
    const db = getDatabase();
    db.prepare('DELETE FROM messages WHERE conversation_id = ?').run(id);
    db.prepare('DELETE FROM conversations WHERE id = ?').run(id);
  },
};

// 消息相关操作
export const messageOps = {
  add: (id: string, conversationId: string, role: string, content: string, emotion?: string): void => {
    const db = getDatabase();
    db.prepare(`
      INSERT INTO messages (id, conversation_id, role, content, emotion, timestamp)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, conversationId, role, content, emotion || null, Date.now());

    // 更新对话时间
    db.prepare(`
      UPDATE conversations SET updated_at = ? WHERE id = ?
    `).run(Date.now(), conversationId);
  },

  getByConversation: (conversationId: string): Array<{
    id: string;
    role: string;
    content: string;
    emotion: string | null;
    timestamp: number;
  }> => {
    const db = getDatabase();
    return db.prepare(`
      SELECT id, role, content, emotion, timestamp
      FROM messages
      WHERE conversation_id = ?
      ORDER BY timestamp ASC
    `).all(conversationId) as Array<{
      id: string;
      role: string;
      content: string;
      emotion: string | null;
      timestamp: number;
    }>;
  },
};

// 提醒相关操作
export const reminderOps = {
  add: (id: string, title: string, time: number, message?: string, repeat?: string): void => {
    const db = getDatabase();
    db.prepare(`
      INSERT INTO reminders (id, title, message, time, repeat, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, title, message || null, time, repeat || 'none', Date.now());
  },

  getAll: (): Array<{
    id: string;
    title: string;
    message: string | null;
    time: number;
    repeat: string;
    enabled: number;
  }> => {
    const db = getDatabase();
    return db.prepare(`
      SELECT * FROM reminders WHERE enabled = 1 ORDER BY time ASC
    `).all() as Array<{
      id: string;
      title: string;
      message: string | null;
      time: number;
      repeat: string;
      enabled: number;
    }>;
  },

  getUpcoming: (withinMs: number = 60000): Array<{
    id: string;
    title: string;
    message: string | null;
    time: number;
  }> => {
    const db = getDatabase();
    const now = Date.now();
    return db.prepare(`
      SELECT id, title, message, time FROM reminders
      WHERE enabled = 1 AND time > ? AND time <= ?
      ORDER BY time ASC
    `).all(now, now + withinMs) as Array<{
      id: string;
      title: string;
      message: string | null;
      time: number;
    }>;
  },

  delete: (id: string): void => {
    const db = getDatabase();
    db.prepare('DELETE FROM reminders WHERE id = ?').run(id);
  },

  toggle: (id: string, enabled: boolean): void => {
    const db = getDatabase();
    db.prepare('UPDATE reminders SET enabled = ? WHERE id = ?').run(enabled ? 1 : 0, id);
  },
};

// 待办事项相关操作
export const todoOps = {
  add: (id: string, title: string, description?: string, dueTime?: number): void => {
    const db = getDatabase();
    const now = Date.now();
    db.prepare(`
      INSERT INTO todos (id, title, description, due_time, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, title, description || null, dueTime || null, now, now);
  },

  getAll: (): Array<{
    id: string;
    title: string;
    description: string | null;
    due_time: number | null;
    completed: number;
    created_at: number;
  }> => {
    const db = getDatabase();
    return db.prepare(`
      SELECT * FROM todos ORDER BY completed ASC, due_time ASC, created_at DESC
    `).all() as Array<{
      id: string;
      title: string;
      description: string | null;
      due_time: number | null;
      completed: number;
      created_at: number;
    }>;
  },

  toggle: (id: string, completed: boolean): void => {
    const db = getDatabase();
    db.prepare(`
      UPDATE todos SET completed = ?, updated_at = ? WHERE id = ?
    `).run(completed ? 1 : 0, Date.now(), id);
  },

  delete: (id: string): void => {
    const db = getDatabase();
    db.prepare('DELETE FROM todos WHERE id = ?').run(id);
  },
};

// 关闭数据库
export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
  }
}
