import { seedDatabase } from "../src/lib/db/seed";

const count = seedDatabase();
console.log(`Seed complete: ${count.startups} sourced startups and ${count.founders} sourced founders.`);
