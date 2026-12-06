import { describe, expect, it } from "vitest";
import { classifyEmailStatus, isEmailSyntaxValid } from "@/lib/email/verification";

describe("email status validation", () => {
  it("checks basic syntax without claiming mailbox verification", () => {
    expect(isEmailSyntaxValid("person@example.test")).toBe(true);
    expect(isEmailSyntaxValid("person@localhost")).toBe(false);
    expect(classifyEmailStatus({ email: "person@example.test", domainValid: true, mxValid: true })).toBe("domain_verified");
  });

  it("requires a source for public status and exposes catch-all uncertainty", () => {
    expect(classifyEmailStatus({ email: "person@example.test", publishedPublicly: true })).toBe("not_found");
    expect(classifyEmailStatus({ email: "person@example.test", publishedPublicly: true, sourceUrl: "https://example.test/contact" })).toBe("public_published");
    expect(classifyEmailStatus({ email: "person@example.test", catchAll: true })).toBe("catch_all_uncertain");
    expect(classifyEmailStatus({ email: "person@example.test", domainValid: false })).toBe("invalid");
    expect(classifyEmailStatus({ email: null })).toBe("not_found");
  });
});
