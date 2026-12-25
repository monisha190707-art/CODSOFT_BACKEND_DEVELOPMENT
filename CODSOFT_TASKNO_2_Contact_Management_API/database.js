const fs=require('node:fs'),path=require('node:path'),Database=require('better-sqlite3'); require('dotenv').config();
const file=path.resolve(process.env.DATABASE_FILE||'./data/contacts.db'); fs.mkdirSync(path.dirname(file),{recursive:true});
const db=new Database(file); db.pragma('journal_mode=WAL'); db.pragma('foreign_keys=ON');
db.exec(`CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT NOT NULL,email TEXT NOT NULL COLLATE NOCASE UNIQUE,password_hash TEXT NOT NULL,created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS contacts(id INTEGER PRIMARY KEY AUTOINCREMENT,user_id INTEGER NOT NULL,name TEXT NOT NULL,email TEXT COLLATE NOCASE,phone TEXT,address TEXT,company TEXT,created_at TEXT DEFAULT CURRENT_TIMESTAMP,updated_at TEXT DEFAULT CURRENT_TIMESTAMP,FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE);
CREATE UNIQUE INDEX IF NOT EXISTS uq_contact_email ON contacts(user_id,email) WHERE email IS NOT NULL AND email<>'';
CREATE UNIQUE INDEX IF NOT EXISTS uq_contact_phone ON contacts(user_id,phone) WHERE phone IS NOT NULL AND phone<> '';
CREATE INDEX IF NOT EXISTS idx_contact_name ON contacts(user_id,name);`);
module.exports=db;