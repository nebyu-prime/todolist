const fs = require("fs");
const path = require("path");
const initSqlJs = require("sql.js");
require("dotenv").config();

const dbPath =
  process.env.SQLITE_PATH || path.join(__dirname, "..", "data", "app.sqlite");
const wasmPath = path.join(
  __dirname,
  "..",
  "node_modules",
  "sql.js",
  "dist",
  "sql-wasm.wasm"
);

const dbPromise = initSqlJs({
  locateFile: () => wasmPath,
}).then((SQL) => {
  const dataDir = path.dirname(dbPath);
  fs.mkdirSync(dataDir, { recursive: true });

  let db;
  if (fs.existsSync(dbPath)) {
    const file = fs.readFileSync(dbPath);
    db = new SQL.Database(file);
  } else {
    db = new SQL.Database();
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS todos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_todos_user_id ON todos (user_id);
  `);

  return db;
});

function mapRows(result) {
  if (!result || result.length === 0) {
    return [];
  }
  const { columns, values } = result[0];
  return values.map((row) => {
    const mapped = {};
    columns.forEach((col, index) => {
      mapped[col] = row[index];
    });
    return mapped;
  });
}

async function save(db) {
  const data = db.export();
  fs.writeFileSync(dbPath, Buffer.from(data));
}

async function run(sql, params = []) {
  const db = await dbPromise;
  db.run(sql, params);
  const idRows = mapRows(db.exec("SELECT last_insert_rowid() AS id"));
  await save(db);
  return { lastInsertRowid: idRows[0] ? idRows[0].id : null };
}

async function get(sql, params = []) {
  const db = await dbPromise;
  const rows = mapRows(db.exec(sql, params));
  return rows[0] || null;
}

async function all(sql, params = []) {
  const db = await dbPromise;
  return mapRows(db.exec(sql, params));
}

module.exports = { run, get, all };
