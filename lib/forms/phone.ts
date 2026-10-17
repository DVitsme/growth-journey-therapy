/**
 * Phone numbers for the contact + careers forms, ported from the Trinity Garage Door site
 * (lib/lead-validation.ts there), where these rules were hardened against real visitors.
 * Shared by the browser (the live mask) and the server schemas (validation), so the two can
 * never disagree. Keep it free of server-only imports.
 *
 * Over-validating is worse than under-validating: a rejected real client is a lost client, so
 * this checks structure only and never tries to prove a line is in service. Letters never get
 * in: a test on 2026-10-17 delivered "Phone: this should not allow letters and format" to the
 * practice inbox, because until then any string up to 40 characters was accepted.
 */

/** N11 codes are reserved service numbers (911, 411...) and are never valid as an area code or exchange. */
const N11 = new Set(["211", "311", "411", "511", "611", "711", "811", "911"]);

/** Strip formatting and drop a leading country code. Accepts every shape a real person types. */
export function normalizePhone(raw: string | undefined | null): string {
  let d = (raw ?? "").replace(/\D/g, "");
  if (d.length === 11 && d[0] === "1") d = d.slice(1);
  return d;
}

/**
 * North American Numbering Plan structure check.
 *
 * Deliberately NOT checked: whether the area code is currently assigned (new ones activate
 * periodically and a hardcoded list would start rejecting real numbers), and whether the line
 * is live. The callback is the real verification step. Pennsylvania area codes are not
 * whitelisted either: plenty of clients carry an out-of-state mobile number.
 *
 * Deliberately ACCEPTED: 555-0100 to 555-0199, the reserved fictional range, so a test
 * submission can use a number that cannot ring a real person.
 */
export function isValidPhone(raw: string | undefined | null): boolean {
  const d = normalizePhone(raw);
  if (!/^\d{10}$/.test(d)) return false;
  const npa = d.slice(0, 3);
  const nxx = d.slice(3, 6);
  if (!/^[2-9]\d{2}$/.test(npa) || !/^[2-9]\d{2}$/.test(nxx)) return false;
  return !N11.has(npa) && !N11.has(nxx);
}

/** E.164 (+12677138831) for a tel: link, which dials correctly from any phone. Null unless valid. */
export function toE164(raw: string | undefined | null): string | null {
  const d = normalizePhone(raw);
  return isValidPhone(d) ? `+1${d}` : null;
}

/** (267) 713-8831, as the practice reads it in the notification. Anything else comes back as given. */
export function formatPhone(raw: string | undefined | null): string {
  const d = normalizePhone(raw);
  return /^\d{10}$/.test(d) ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : (raw ?? "");
}

/**
 * Progressive display mask, `(267) 713-8831`: standard US convention, no spaces around the
 * hyphen, and character for character what `formatPhone` sends the practice. The hyphen only
 * appears with the seventh digit. Purely cosmetic: the server re-checks and re-formats.
 */
export function maskPhoneDisplay(digits: string): string {
  const d = digits.slice(0, 10);
  if (d.length === 0) return "";
  if (d.length < 3) return `(${d}`;
  if (d.length === 3) return `(${d})`;
  if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}

/**
 * Character index just after the nth digit of a masked string.
 *
 * The caret has to be anchored to a DIGIT COUNT, not a character offset. The usual "save
 * selectionStart, restore it after render" trick works only for transforms that preserve
 * length; a mask changes it, so "2677" becoming "(267) 7" makes the old offset meaningless.
 */
export function caretAfterDigit(masked: string, n: number): number {
  if (n <= 0) return 0;
  let seen = 0;
  for (let i = 0; i < masked.length; i++) {
    if (masked[i] >= "0" && masked[i] <= "9" && ++seen === n) {
      // If only separators follow, jump to the end so the caret never parks inside punctuation.
      return /\d/.test(masked.slice(i + 1)) ? i + 1 : masked.length;
    }
  }
  return masked.length;
}

/**
 * One input event of the live mask, kept pure so it can be tested without a browser.
 * `prevDigits` is the digit stream this returned last time; `inputType` is the native
 * InputEvent's, never `event.key` (Android IME keyboards report "Unidentified").
 */
export function maskPhoneInput(
  value: string,
  caret: number,
  inputType: string | undefined,
  prevDigits: string,
): { value: string; caret: number; digits: string } {
  // Counted as raw digits. Trinity's copy used normalizePhone here, which already drops the
  // leading 1 of an 11-digit paste, so the strip below took it off twice and left the caret
  // one digit short of the end after pasting or autofilling "+1 267 713 8831".
  let before = value.slice(0, caret).replace(/\D/g, "").length;
  let digits = value.replace(/\D/g, "");

  // A North American area code can never begin with 1, so a leading 1 is unambiguously a
  // country code. Handles someone pasting or autofilling "+1 267 713 8831".
  if (digits.length > 1 && digits[0] === "1") {
    digits = digits.slice(1);
    if (before > 0) before -= 1;
  }

  // Deleting a SEPARATOR leaves the digit stream identical, so a naive reformat would put it
  // straight back and the key would appear dead. Remove the digit they were aiming at instead.
  const sameLength = digits.length === prevDigits.length;
  if (sameLength && inputType === "deleteContentBackward" && before > 0) {
    digits = digits.slice(0, before - 1) + digits.slice(before);
    before -= 1;
  } else if (sameLength && inputType === "deleteContentForward" && before < digits.length) {
    digits = digits.slice(0, before) + digits.slice(before + 1);
  }

  // Capped here and NOT with a maxLength attribute: maxLength truncates a pasted or autofilled
  // "+12677138831" before this code ever sees it, so the country code could never be stripped.
  digits = digits.slice(0, 10);
  before = Math.min(before, digits.length);

  const next = maskPhoneDisplay(digits);
  return { value: next, caret: caretAfterDigit(next, before), digits };
}
