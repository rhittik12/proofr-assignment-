export type TestEventKind = "test_email_opened" | "test_send_confirmed";

export function sameEmailAddress(savedAddress: string, requestedAddress: string) {
  return savedAddress.trim().toLocaleLowerCase() === requestedAddress.trim().toLocaleLowerCase();
}

export function buildTestEmailAction(input: {
  profileEmail: string;
  requestedEmail: string;
  subject: string;
  body: string;
  kind: TestEventKind;
}) {
  if (!input.profileEmail.trim() || !sameEmailAddress(input.profileEmail, input.requestedEmail)) {
    return { error: "Test emails can only use the email saved in your own profile." } as const;
  }
  const note = input.kind === "test_email_opened"
    ? `Gmail compose opened for the profile owner: ${input.profileEmail}. Delivery has not been confirmed.`
    : `User confirmed they sent a test to their own profile address: ${input.profileEmail}. Delivery and opening are not verified.`;
  const compose = new URL("https://mail.google.com/mail/");
  compose.searchParams.set("view", "cm");
  compose.searchParams.set("fs", "1");
  compose.searchParams.set("to", input.profileEmail.trim());
  compose.searchParams.set("su", input.subject);
  compose.searchParams.set("body", input.body);
  return { composeUrl: compose.toString(), message: note } as const;
}
