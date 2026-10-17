"use client";

import { useRef, useState, type ChangeEvent, type FocusEvent, type InputHTMLAttributes } from "react";
import { isValidPhone, maskPhoneInput } from "@/lib/forms/phone";

type DataAttributes = { [key: `data-${string}`]: string };

/**
 * The phone field for the contact + careers forms, ported from the Trinity Garage Door contact
 * form (components/contact-form.tsx there): a live (267) 713-8831 mask, a check when the field
 * is left, and an error that clears the moment the number is fixed.
 *
 * ⚠️ **Deliberately UNCONTROLLED.** The DOM owns the value and the mask rewrites it in place. If
 * this JS ever fails, the field degrades to a plain working <input type="tel">, where a
 * controlled input whose state stopped updating would refuse typing altogether.
 *
 * The mask runs on React's onChange, which maps to the native `input` event and so fires on
 * AUTOFILL as well as typing. Never move it to keydown: autofill fires no key events.
 *
 * `state` is the form's action state. A verdict made here is tied to the state it was made
 * against, so the server's next answer always takes over, with no effect needed to reset it.
 */
export function usePhoneField<S>(state: S, { required, message }: { required: boolean; message: string }) {
  const prevDigits = useRef("");
  const [check, setCheck] = useState<{ state: S; error: string | null } | null>(null);

  // An error, null when the value is fine, or undefined for no opinion: an empty required field
  // is left to the server's "required" message, so tabbing past it does not raise an error.
  const verdict = (v: string) => (!v.trim() ? (required ? undefined : null) : isValidPhone(v) ? null : message);

  function onChange(e: ChangeEvent<HTMLInputElement>) {
    const el = e.currentTarget;
    const native = e.nativeEvent as InputEvent;
    if (!native?.isComposing) {
      const r = maskPhoneInput(el.value, el.selectionStart ?? el.value.length, native?.inputType, prevDigits.current);
      prevDigits.current = r.digits;
      // Only touch the DOM when the mask changes something. Rewriting on every event is what
      // turns a writing assistant or translator extension into a fight: the two ping-pong and
      // the field appears to freeze, then snap back.
      if (el.value !== r.value) {
        el.value = r.value;
        try {
          el.setSelectionRange(r.caret, r.caret);
        } catch {
          // Throws only on input types without a caret; this one is type="tel".
        }
      }
    }
    // Clear the moment it is fixed, rather than making them submit again to find out. Never
    // raise one mid-typing: that would fire while someone is still entering the number.
    if (verdict(el.value) === null && (check?.state !== state || check.error !== null)) {
      setCheck({ state, error: null });
    }
  }

  function onBlur(e: FocusEvent<HTMLInputElement>) {
    const v = verdict(e.currentTarget.value);
    if (v !== undefined) setCheck({ state, error: v });
  }

  const inputProps: InputHTMLAttributes<HTMLInputElement> & DataAttributes = {
    name: "phone",
    type: "tel",
    inputMode: "tel",
    autoComplete: "tel",
    // A phone number has nothing to spell- or grammar-check, and writing assistants attach to
    // inputs, inject an overlay and dispatch their own events: a known way for a masked field
    // to appear to freeze and then reset (seen on the Trinity form, 2026-08-01).
    spellCheck: false,
    autoCorrect: "off",
    autoCapitalize: "off",
    "data-gramm": "false",
    "data-gramm_editor": "false",
    "data-enable-grammarly": "false",
    onChange,
    onBlur,
  };

  return {
    inputProps,
    /** What to show: this field's own verdict on the current state if it has one, else the server's. */
    error: (serverError: string | null) => (check?.state === state ? check.error : serverError),
  };
}
