import { resolve } from "node:path";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { db } from "../src/lib/db";
import { seedDatabase } from "../src/lib/db/seed";

migrate(db, { migrationsFolder: resolve(process.cwd(), "drizzle") });
const count = seedDatabase();
console.log(`Updraft database ready: ${count.startups} sourced startups and ${count.founders} sourced founders.`);
