import { Body, Container, Head, Heading, Hr, Html, Link, Preview, Section, Text } from "@react-email/components";
import type { CSSProperties, ReactNode } from "react";

/**
 * The one pattern every email from the site follows: both auto-replies and both notifications
 * to the practice. Paper background, a white card, the green name bar, the main section, then
 * a footer under a rule. Change the look here, never in a single email.
 *
 * Inline styles and literal hex throughout: mail clients strip <style> blocks and ignore CSS
 * variables. The colours are the site's brand tokens (app/globals.css).
 *
 * House style for all email copy, subjects and previews included (agency request, 2026-10-17):
 * no em or en dashes, and no reply-time promises.
 */
export const GREEN = "#2f7863";
export const INK = "#2c2a26";
export const PAPER = "#f4f1ea";
export const MUTED = "#6b6862";
export const RULE = "#e7e2d6";

export function EmailLayout({
  lang,
  preview,
  footer,
  children,
}: {
  lang: string;
  preview: string;
  footer: ReactNode;
  children: ReactNode;
}) {
  return (
    <Html lang={lang}>
      <Head />
      <Preview>{preview}</Preview>
      <Body style={{ backgroundColor: PAPER, margin: 0, padding: "24px 0", fontFamily: "Arial, Helvetica, sans-serif" }}>
        <Container style={{ maxWidth: 520, margin: "0 auto", backgroundColor: "#ffffff", borderRadius: 12, overflow: "hidden" }}>
          <Section style={{ backgroundColor: GREEN, padding: "22px 32px" }}>
            <Text style={{ margin: 0, color: "#ffffff", fontSize: 18, fontWeight: 700, letterSpacing: "0.2px" }}>
              Growth Journey Therapy
            </Text>
          </Section>
          <Section style={{ padding: "28px 32px 8px" }}>{children}</Section>
          <Section style={{ padding: "18px 32px 26px" }}>
            <Hr style={{ borderColor: RULE, margin: "6px 0 16px" }} />
            {footer}
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

export function Title({ children }: { children: ReactNode }) {
  return (
    <Heading as="h1" style={{ margin: "0 0 14px", fontSize: 22, color: INK, fontWeight: 700 }}>
      {children}
    </Heading>
  );
}

export function Paragraph({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <Text style={{ margin: "0 0 16px", fontSize: 16, lineHeight: 1.6, color: INK, ...style }}>{children}</Text>;
}

/** Small uppercase label, as the site's own form labels are. */
export function Label({ children }: { children: ReactNode }) {
  return (
    <Text
      style={{
        margin: "0 0 6px",
        fontSize: 13,
        fontWeight: 700,
        letterSpacing: "0.4px",
        textTransform: "uppercase",
        color: MUTED,
      }}
    >
      {children}
    </Text>
  );
}

export function InlineLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} style={{ color: GREEN, fontWeight: 600 }}>
      {children}
    </Link>
  );
}

export function ButtonLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      style={{
        display: "inline-block",
        backgroundColor: GREEN,
        color: "#ffffff",
        fontSize: 15,
        fontWeight: 600,
        textDecoration: "none",
        padding: "11px 24px",
        borderRadius: 9999,
      }}
    >
      {children}
    </Link>
  );
}

/** Secondary footer text: the crisis line, a notification's note on where it came from. */
export function SmallPrint({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <Text style={{ margin: "0 0 18px", fontSize: 13, lineHeight: 1.6, color: MUTED, ...style }}>{children}</Text>;
}

export function SignOff({ signoff, team }: { signoff: string; team: string }) {
  return (
    <Text style={{ margin: 0, fontSize: 15, lineHeight: 1.5, color: INK }}>
      {signoff}
      <br />
      {team}
    </Text>
  );
}
