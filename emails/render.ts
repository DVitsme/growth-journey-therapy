import { render } from "@react-email/render";
import type { ReactElement } from "react";

/**
 * Every email's HTML part goes through here, rendered once before sending and passed as `html`.
 *
 * The HTML never decides whether an email goes out: on a render failure this logs and returns
 * undefined, and the email is sent as plain text. Passing `react` to Resend instead would render
 * inside send(), where a template error rejects the send itself, and would re-render on every
 * retry. Rendered once, every retry layer re-sends identical bytes under the same idempotency key.
 */
export async function renderEmail(email: ReactElement, label: string): Promise<string | undefined> {
  try {
    return await render(email);
  } catch (e) {
    console.error(`[email] ${label}: HTML render failed, sending plain text only:`, e);
    return undefined;
  }
}
