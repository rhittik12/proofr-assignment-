import { expect, test } from "@playwright/test";
import { Buffer } from "node:buffer";
import { mkdir } from "node:fs/promises";

function resumePdf(lines: string[]) {
  const escape = (value: string) => value.replace(/[()\\]/g, "\\$&");
  const stream = ["BT", "/F1 12 Tf", "72 740 Td", ...lines.map((line) => `(${escape(line)}) Tj 0 -16 Td`), "ET"].join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    `<< /Length ${Buffer.byteLength(stream, "latin1")} >>\nstream\n${stream}\nendstream`,
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(pdf, "latin1"));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xrefOffset = Buffer.byteLength(pdf, "latin1");
  pdf += `xref\n0 6\n0000000000 65535 f \n${offsets.slice(1).map((offset) => `${String(offset).padStart(10, "0")} 00000 n `).join("\n")}\ntrailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return Buffer.from(pdf, "latin1");
}

test("profile to sourced founder, saved draft and safe test log", async ({ page, request }) => {
  await mkdir("docs/screenshots", { recursive: true });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Find the people behind/ })).toBeVisible();
  await expect(page.locator(".hero-content")).toHaveCSS("opacity", "1");
  await page.screenshot({ path: "docs/screenshots/landing.png", fullPage: true });
  await page.getByRole("link", { name: "Find your people" }).click();
  await expect(page).toHaveURL(/\/app\/profile$/);

  await page.locator("#resume-upload").setInputFiles({
    name: "asha-resume.pdf", mimeType: "application/pdf", buffer: resumePdf([
      "Asha Rao", "asha@example.test", "Location: Bengaluru, India", "Work preference: Hybrid",
      "Professional Summary", "Early-career engineer focused on developer tools.",
      "Technical Skills", "API testing, TypeScript", "Interests", "Developer tools",
      "Preferred Roles", "Software engineer", "Preferred Industries", "Developer tools",
      "Education", "IIT Bombay", "B.Tech, Computer Science | 2025",
      "Experience", "Example Labs | Engineering Intern | Built a search page",
      "Projects", "TraceKit | Built API testing reports",
    ]),
  });
  await expect(page.getByText(/Review every extracted field below/)).toBeVisible();
  await expect(page.getByLabel("Full name")).toHaveValue("Asha Rao");
  await expect(page.getByLabel("Your email")).toHaveValue("asha@example.test");
  await page.getByLabel("Portfolio or GitHub").fill("https://example.test/work");
  await expect(page.getByLabel("Education", { exact: false })).toHaveValue(/IIT Bombay/);
  await expect(page.getByLabel("Projects", { exact: false })).toHaveValue(/TraceKit/);
  await page.getByRole("button", { name: "Save my profile" }).click();
  await expect(page.getByText("Your profile is saved locally and ready to use for matching.")).toBeVisible();

  await page.goto("/app");
  await expect(page.getByRole("heading", { name: "A little momentum." })).toBeVisible();
  await expect(page.locator(".stat-card").filter({ hasText: "Startups sourced" }).locator(".stat-value")).toHaveText("15");
  await expect(page.locator(".stat-card").filter({ hasText: "Founders in the map" }).locator(".stat-value")).toHaveText("31");
  await expect(page.getByText("Your log is ready")).toBeVisible();

  await page.goto("/app/startups");
  await page.getByRole("textbox", { name: "Search startups" }).fill("Razorpay");
  await page.getByRole("textbox", { name: "Search startups" }).press("Enter");
  await page.getByRole("link", { name: "Razorpay", exact: true }).click();
  await expect(page.getByText("Harshil Mathur")).toBeVisible();
  await page.getByRole("link", { name: "Open Harshil Mathur profile" }).click();
  await expect(page.getByRole("heading", { name: "Harshil Mathur", level: 1 })).toBeVisible();
  await page.getByRole("button", { name: "Create grounded email" }).click();
  await expect(page).toHaveURL(/\/app\/drafts\/[0-9a-f-]+$/);
  await expect(page.getByLabel("Email body")).toBeEnabled();
  await expect(page.getByLabel("Email body")).toHaveValue(/Asha Rao/);
  await expect(page.getByLabel("Email body")).toHaveValue(/My work: https:\/\/example\.test\/work/);
  await page.getByLabel("Subject").fill("An introduction to Razorpay from Asha");
  await page.getByLabel("Email body").fill("Hi Harshil,\n\nA reviewed test draft from my saved profile.\n\nThanks,\nAsha Rao");
  await expect(page.getByLabel("Subject")).toHaveValue("An introduction to Razorpay from Asha");
  await expect(page.getByLabel("Email body")).toHaveValue(/A reviewed test draft/);
  const saveResponse = page.waitForResponse((response) => response.url().includes("/api/drafts/") && response.request().method() === "PUT");
  await page.getByRole("button", { name: "Save edits" }).click();
  const response = await saveResponse;
  const saveData = await response.json();
  expect(saveData.draft.subject).toBe("An introduction to Razorpay from Asha");
  expect(saveData.draft.body).toContain("A reviewed test draft");
  await expect(page.getByText("Your edits are saved locally.")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Subject")).toHaveValue("An introduction to Razorpay from Asha");
  await expect(page.getByLabel("Email body")).toHaveValue(/A reviewed test draft/);
  const firstDraftPath = new URL(page.url()).pathname;
  await page.getByRole("button", { name: "Regenerate" }).click();
  await page.waitForURL((url) => url.pathname !== firstDraftPath);
  await expect(page.getByLabel("Email body")).toBeEnabled();
  await expect(page.getByLabel("Email body")).toHaveValue(/Asha Rao/);
  await page.getByLabel("Email body").fill("Hi Harshil,\n\nA reviewed test draft from my saved profile.\n\nThanks,\nAsha Rao");
  await page.getByRole("button", { name: "Save edits" }).click();
  await expect(page.getByText("Your edits are saved locally.")).toBeVisible();
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.getByRole("button", { name: "Copy subject" }).click();
  await expect(page.getByRole("button", { name: "Copied" }).first()).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("Razorpay");
  await page.getByRole("button", { name: "Copy body" }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("Asha Rao");
  await page.getByRole("button", { name: "Open a test to myself" }).click();
  await expect(page.getByRole("dialog").getByText("asha@example.test")).toBeVisible();
  await page.getByRole("button", { name: "Cancel" }).click();
  await page.getByLabel("Outreach note").fill("Review the current career page before any future outreach.");
  await page.getByRole("button", { name: "Save note" }).click();
  await expect(page.getByText("Your note was added to the outreach log.")).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: "docs/screenshots/email-studio.png" });

  const draftId = new URL(page.url()).pathname.split("/").at(-1)!;
  const opened = await request.post("/api/outreach/test-email", { data: { draftId, profileEmail: "asha@example.test", kind: "test_email_opened" } });
  expect(opened.ok()).toBeTruthy();
  const action = await opened.json();
  expect(action.composeUrl).toMatch(/^https:\/\/mail\.google\.com\/mail\//);
  expect(new URL(action.composeUrl).searchParams.get("to")).toBe("asha@example.test");
  expect(action.message).toContain("Delivery has not been confirmed");
  const rejected = await request.post("/api/outreach/test-email", { data: { draftId, profileEmail: "founder@razorpay.com", kind: "test_email_opened" } });
  expect(rejected.status()).toBe(403);

  const publishedFounder = await request.get("/api/founders/sriharsha-majety");
  expect(publishedFounder.ok()).toBeTruthy();
  const publicEmailRecord = (await publishedFounder.json()).founder.email;
  expect(publicEmailRecord.status).toBe("public_published");
  expect(publicEmailRecord.sourceUrl).toContain("Swiggy-Limited-UDRHP-I-Filing-Version");
  expect(publicEmailRecord.mailboxVerified).toBe(false);

  await page.goto("/app/activity");
  const testEvent = page.locator(".timeline-item").filter({ hasText: "Test email opened" }).first();
  await expect(testEvent).toBeVisible();
  await expect(testEvent.getByText("Delivery has not been confirmed", { exact: false })).toBeVisible();
  await expect(page.getByText("Review the current career page before any future outreach.")).toBeVisible();

  await page.goto("/app/drafts");
  const currentDraftRow = page.getByRole("row").filter({ hasText: "Harshil Mathur" }).first();
  await currentDraftRow.getByRole("button", { name: "Archive" }).click();
  await page.getByRole("button", { name: "Archived" }).click();
  await expect(page.getByRole("row").filter({ hasText: "Harshil Mathur" })).toBeVisible();
});
