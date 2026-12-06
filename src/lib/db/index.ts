import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { schema } from "@/lib/db/schema";

const databasePath = process.env.DATABASE_URL?.replace(/^\.\//, "") ?? "data/updraft.sqlite";
const absoluteDatabasePath = path.isAbsolute(databasePath) ? databasePath : path.resolve(/* turbopackIgnore: true */ process.cwd(), databasePath);
mkdirSync(path.dirname(absoluteDatabasePath), { recursive: true });

const sqlite = new Database(absoluteDatabasePath);
sqlite.pragma("foreign_keys = ON");
sqlite.pragma("journal_mode = WAL");

export const db = drizzle(sqlite, { schema });
export { sqlite };
