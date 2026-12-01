
const Database = require("better-sqlite3");
const path = require("path");

const dbPath = path.join(__dirname, "visitor_slideshow.db");

const db = new Database(dbPath);

// Enable foreign key support
db.pragma("foreign_keys = ON");

// Enable better database performance
db.pragma("journal_mode = WAL");

// Create database tables
db.exec(`
    CREATE TABLE IF NOT EXISTS visitors (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        visitor_code TEXT NOT NULL UNIQUE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS photos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        visitor_id INTEGER NOT NULL,
        filename TEXT NOT NULL,
        original_name TEXT NOT NULL,
        mime_type TEXT NOT NULL,
        file_size INTEGER NOT NULL,
        consent_given INTEGER NOT NULL DEFAULT 0,
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

        FOREIGN KEY (visitor_id)
        REFERENCES visitors(id)
        ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_photos_visitor
    ON photos(visitor_id);

    CREATE INDEX IF NOT EXISTS idx_photos_active
    ON photos(is_active, created_at);
`);

console.log("SQLite database connected successfully!");

module.exports = db;
