import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

export async function GET() {
  const content = await readFile(resolve(process.cwd(), "docs/evaluation-mapping.md"), "utf8");
  return new Response(content, { headers: { "content-type": "text/markdown; charset=utf-8", "cache-control": "private, no-store" } });
}
