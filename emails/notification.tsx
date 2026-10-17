import { Fragment } from "react";
import { Link, Section, Text } from "@react-email/components";
import { EmailLayout, GREEN, INK, Label, MUTED, PAPER, RULE, SmallPrint, Title } from "./layout";

/** Shown for an empty optional field, in words rather than a dash (see the house style in ./layout). */
export const NOT_PROVIDED = "Not provided";

export type NotificationField = { label: string; value: string; href?: string };

export type SubmissionNotificationProps = {
  /** "New website inquiry": the heading here, and the first line of the plain-text part. */
  title: string;
  fields: NotificationField[];
  messageLabel: string;
  /** Free text exactly as typed. Line breaks are kept; React escapes it, so it can never become markup. */
  message: string;
  /** Footer: where the submission came from, and what Reply does. */
  note: string;
};

/**
 * Lets a phone wrap an email address after the @ instead of mid-word ("…example.co" / "m" was
 * measured at 380px). <wbr> adds no character, so a copied address stays exact.
 */
function breakable(value: string) {
  const at = value.indexOf("@");
  if (at < 0) return value;
  return (
    <>
      {value.slice(0, at + 1)}
      <wbr />
      {value.slice(at + 1)}
    </>
  );
}

/**
 * What the practice receives for each form submission, in the same pattern as the auto-replies.
 * The plain-text part comes from the same props (`submissionNotificationText`), so the two parts
 * of one email can never disagree about what was submitted.
 */
export function SubmissionNotification({ title, fields, messageLabel, message, note }: SubmissionNotificationProps) {
  const lines = (message.trim() || NOT_PROVIDED).split(/\r?\n/);
  return (
    <EmailLayout
      lang="en"
      preview={`${title}: ${fields[0]?.value ?? ""}`}
      footer={<SmallPrint style={{ margin: 0 }}>{note}</SmallPrint>}
    >
      <Title>{title}</Title>
      <table
        role="presentation"
        width="100%"
        cellPadding={0}
        cellSpacing={0}
        style={{ borderCollapse: "collapse", margin: "0 0 22px" }}
      >
        <tbody>
          {fields.map((f) => (
            <tr key={f.label}>
              <td
                style={{
                  width: 96,
                  padding: "9px 12px 9px 0",
                  verticalAlign: "top",
                  borderBottom: `1px solid ${RULE}`,
                  fontSize: 13,
                  fontWeight: 700,
                  letterSpacing: "0.4px",
                  textTransform: "uppercase",
                  color: MUTED,
                }}
              >
                {f.label}
              </td>
              <td
                style={{
                  padding: "9px 0",
                  verticalAlign: "top",
                  borderBottom: `1px solid ${RULE}`,
                  fontSize: 16,
                  lineHeight: 1.5,
                  color: INK,
                  wordBreak: "break-word",
                }}
              >
                {f.href ? (
                  <Link href={f.href} style={{ color: GREEN, fontWeight: 600 }}>
                    {breakable(f.value)}
                  </Link>
                ) : (
                  breakable(f.value)
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Label>{messageLabel}</Label>
      {/* Bottom margin matched to the auto-replies, so every email has the same gap above the footer rule. */}
      <Section style={{ backgroundColor: PAPER, borderLeft: `3px solid ${GREEN}`, borderRadius: 6, margin: "0 0 6px" }}>
        <Text style={{ margin: 0, padding: "14px 16px", fontSize: 16, lineHeight: 1.6, color: INK }}>
          {lines.map((line, i) => (
            <Fragment key={i}>
              {i > 0 && <br />}
              {line}
            </Fragment>
          ))}
        </Text>
      </Section>
    </EmailLayout>
  );
}

export function submissionNotificationText({ title, fields, messageLabel, message, note }: SubmissionNotificationProps) {
  return [
    title,
    "",
    ...fields.map((f) => `${f.label}: ${f.value}`),
    "",
    `${messageLabel}:`,
    message.trim() || NOT_PROVIDED,
    "",
    note,
  ].join("\n");
}
