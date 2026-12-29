import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { getPool } from "./config/db.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function resolveSqlDir() {
  const candidates = [
    path.resolve(__dirname, "..", "sql"),
    path.resolve(process.cwd(), "sql"),
    path.resolve(__dirname, "..", "..", "submission", "database"),
    path.resolve(process.cwd(), "..", "submission", "database"),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, "V1__soccer_booker_demo_schema.sql"))) {
      return dir;
    }
  }
  throw new Error(`Could not locate SQL migration directory. Checked: ${candidates.join(", ")}`);
}

function listMigrations(dir) {
  return fs
    .readdirSync(dir)
    .map((filename) => {
      const match = filename.match(/^V(\d+)__.*\.sql$/i);
      if (!match) return null;
      return { version: Number(match[1]), filename };
    })
    .filter(Boolean)
    .sort((a, b) => a.version - b.version);
}

async function runSqlMigration(pool, dir, migration) {
  const fullPath = path.join(dir, migration.filename);
  if (!fs.existsSync(fullPath)) return false;
  console.log(`[V${migration.version}] Running ${migration.filename}...`);
  const sql = fs.readFileSync(fullPath, "utf8");
  await pool.query(sql);
  console.log(`[V${migration.version}] ${migration.filename} applied!`);
  return true;
}

async function main() {
  const pool = getPool();
  const dbDir = resolveSqlDir();
  console.log("SQL directory:", dbDir);

  const migrations = listMigrations(dbDir);
  if (migrations.length === 0) {
    throw new Error(`No V*__*.sql migrations found in ${dbDir}`);
  }
  console.log(
    `Discovered ${migrations.length} migrations: ${migrations.map((m) => `V${m.version}`).join(", ")}`
  );

  console.log("Connecting to PostgreSQL...");
  await pool.query("SELECT 1");
  console.log("Connected!");

  // Check if base schema (V1-V3) already initialized (idempotent for cloud re-runs)
  const { rows: checkRows } = await pool.query(
    `SELECT to_regclass('public.users') AS users_table`
  );
  const alreadyInitialized = Boolean(checkRows[0]?.users_table);

  const baseMigrations = migrations.filter((m) => m.version <= 3);
  const incrementalMigrations = migrations.filter((m) => m.version >= 4);

  if (!alreadyInitialized) {
    for (const migration of baseMigrations) {
      await runSqlMigration(pool, dbDir, migration);
    }
  } else {
    console.log("Base schema (V1-V3) already initialized; skipping destructive re-seed.");
  }

  // Always run all idempotent migrations (V4 through V10+) in numeric order
  for (const migration of incrementalMigrations) {
    await runSqlMigration(pool, dbDir, migration);
  }

  const tables = [
    "users",
    "roles",
    "pitch_complexes",
    "pitches",
    "time_slots",
    "venue_services",
    "bookings",
    "booking_services",
    "match_posts",
    "reviews",
  ];
  console.log("\n=== DATABASE TABLE COUNTS ===");
  for (const t of tables) {
    const { rows: exists } = await pool.query(`SELECT to_regclass($1) AS tbl`, [`public.${t}`]);
    if (!exists[0]?.tbl) continue;
    const { rows } = await pool.query(`SELECT COUNT(*)::int AS cnt FROM ${t}`);
    console.log(`  ${t.padEnd(22)}: ${rows[0].cnt}`);
  }

  await pool.end();
}

main().catch((err) => {
  console.error("Setup failed:", err);
  process.exit(1);
});
