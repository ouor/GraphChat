import Database from 'better-sqlite3';
import { app } from 'electron';
import path from 'path';
import fs from 'fs';

let db: Database.Database;

export function initDB() {
  const userDataPath = app.getPath('userData');
  const dbPath = path.join(userDataPath, 'graphchat.db');

  // Ensure directory exists (though userData usually exists)
  if (!fs.existsSync(userDataPath)) {
    fs.mkdirSync(userDataPath, { recursive: true });
  }

  console.log(`Initializing Database at: ${dbPath}`);
  db = new Database(dbPath);
  
  // Enable WAL mode for better performance
  db.pragma('journal_mode = WAL');

  createTables();
}

export function getDB() {
  if (!db) {
    throw new Error('Database not initialized. Call initDB() first.');
  }
  return db;
}

function createTables() {
  const schema = `
    -- 1. Canvases (Workspaces)
    CREATE TABLE IF NOT EXISTS canvases (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        viewport_x REAL DEFAULT 0,
        viewport_y REAL DEFAULT 0,
        zoom_level REAL DEFAULT 1.0,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now'))
    );

    -- 2. Nodes
    CREATE TABLE IF NOT EXISTS nodes (
        id TEXT PRIMARY KEY,
        canvas_id TEXT NOT NULL,
        parent_id TEXT,
        
        type TEXT NOT NULL DEFAULT 'chat', -- 'root', 'chat'
        question TEXT,        -- User Input
        content TEXT,         -- AI Output
        summary TEXT,
        
        model_provider TEXT,
        model_name TEXT,
        
        position_x REAL NOT NULL,
        position_y REAL NOT NULL,
        
        meta_data TEXT,
        
        created_at TEXT DEFAULT (datetime('now')),
        
        FOREIGN KEY (canvas_id) REFERENCES canvases(id) ON DELETE CASCADE,
        FOREIGN KEY (parent_id) REFERENCES nodes(id) ON DELETE CASCADE
    );

    -- 3. Settings
    CREATE TABLE IF NOT EXISTS app_settings (
        key TEXT PRIMARY KEY,
        value TEXT
    );

    -- Indexes
    CREATE INDEX IF NOT EXISTS idx_nodes_canvas_id ON nodes(canvas_id);
    CREATE INDEX IF NOT EXISTS idx_nodes_parent_id ON nodes(parent_id);
  `;

  db.exec(schema);
  console.log('Database tables verified/created.');
}
