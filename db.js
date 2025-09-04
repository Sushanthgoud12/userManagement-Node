const sqlite3 = require("sqlite3").verbose();
const db = new sqlite3.Database("./user_management.db");

// Create tables
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS managers (
    manager_id TEXT PRIMARY KEY,
    is_active INTEGER DEFAULT 1
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS users (
    user_id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    mob_num TEXT NOT NULL,
    pan_num TEXT NOT NULL,
    manager_id TEXT,
    created_at TEXT,
    updated_at TEXT,
    is_active INTEGER DEFAULT 1,
    FOREIGN KEY(manager_id) REFERENCES managers(manager_id)
  )`);

  // Prefill managers
  db.run(`INSERT OR IGNORE INTO managers (manager_id, is_active) VALUES 
    ('11111111-1111-1111-1111-111111111111', 1),
    ('22222222-2222-2222-2222-222222222222', 1)`);
});

module.exports = db;
