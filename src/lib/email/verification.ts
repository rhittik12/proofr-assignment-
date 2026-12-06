export type EmailStatus = "public_published" | "domain_verified" | "inferred_unverified" | "catch_all_uncertain" | "invalid" | "not_found";

export type VerificationFacts = {
  email: string | null;
  sourceUrl?: string | null;
  publishedPublicly?: boolean;
  inferred?: boolean;
  syntaxValid?: boolean | null;
  domainValid?: boolean | null;
  mxValid?: boolean | null;
  mailboxVerified?: boolean;
  catchAll?: boolean | null;
};

export function isEmailSyntaxValid(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

export function classifyEmailStatus(facts: VerificationFacts): EmailStatus {
  if (!facts.email) return "not_found";
  const syntax = facts.syntaxValid ?? isEmailSyntaxValid(facts.email);
  if (!syntax || facts.domainValid === false) return "invalid";
  if (facts.catchAll === true) return "catch_all_uncertain";
  if (facts.publishedPublicly && facts.sourceUrl) return "public_published";
  if (facts.inferred) return "inferred_unverified";
  if (facts.domainValid && facts.mxValid && !facts.mailboxVerified) return "domain_verified";
  return "not_found";
}

export async function verifyDomain(email: string) {
  const normalized = email.trim();
  if (!isEmailSyntaxValid(normalized)) return { syntaxValid: false, domainValid: false, mxValid: false, mailboxVerified: false as const };
  const domain = normalized.split("@")[1].toLowerCase();
  const dns = await import("node:dns/promises");
  let mxValid = false;
  try {
    const records = await dns.resolveMx(domain);
    mxValid = records.length > 0;
    return { syntaxValid: true, domainValid: true, mxValid, mailboxVerified: false as const };
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "ENOTFOUND" || code === "ENODATA") return { syntaxValid: true, domainValid: false, mxValid: false, mailboxVerified: false as const };
    try {
      await dns.resolve(domain);
      return { syntaxValid: true, domainValid: true, mxValid, mailboxVerified: false as const };
    } catch (addressError) {
      const addressCode = (addressError as NodeJS.ErrnoException).code;
      return { syntaxValid: true, domainValid: addressCode === "ENODATA", mxValid, mailboxVerified: false as const };
    }
  }
}
