import { describe, expect, it } from "vitest";
import { buildTestEmailAction, sameEmailAddress } from "@/lib/outreach/safety";

describe("test email safety", () => {
  it("accepts only the profile owner's own email address", () => {
    expect(sameEmailAddress(" Asha@Example.test ", "asha@example.test")).toBe(true);
    const rejected = buildTestEmailAction({ profileEmail: "asha@example.test", requestedEmail: "founder@company.test", subject: "Hello", body: "Test", kind: "test_email_opened" });
    expect(rejected).toEqual({ error: "Test emails can only use the email saved in your own profile." });
  });

  it("builds a Gmail compose URL for only the profile owner's address", () => {
    const result = buildTestEmailAction({ profileEmail: "asha+demo@example.test", requestedEmail: "ASHA+DEMO@example.test", subject: "A + B", body: "Line one\nLine two", kind: "test_send_confirmed" });
    expect("error" in result).toBe(false);
    if ("error" in result) return;
    const compose = new URL(result.composeUrl);
    expect(compose.origin).toBe("https://mail.google.com");
    expect(compose.pathname).toBe("/mail/");
    expect(compose.searchParams.get("view")).toBe("cm");
    expect(compose.searchParams.get("to")).toBe("asha+demo@example.test");
    expect(compose.searchParams.get("su")).toBe("A + B");
    expect(compose.searchParams.get("body")).toBe("Line one\nLine two");
    expect(result.message).toContain("Delivery and opening are not verified");
    expect(result.message).not.toMatch(/delivered|opened successfully/i);
  });
});
