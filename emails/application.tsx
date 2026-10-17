import { Body, Container, Head, Heading, Hr, Html, Link, Preview, Section, Text } from "@react-email/components";

const GREEN = "#2f7863";
const INK = "#2c2a26";
const PAPER = "#f4f1ea";

/**
 * Auto-reply to a careers applicant, the counterpart of InquiryConfirmation (emails/inquiry.tsx):
 * same layout, and like it, no echo of what they submitted. English only, as the careers page is.
 * The form cannot take a resume, so the address for it is named in the text rather than left to a
 * Reply-To the applicant cannot see. It promises contact, never a time.
 */
export function ApplicationConfirmation({ name, resumeEmail }: { name: string; resumeEmail: string }) {
  return (
    <Html lang="en">
      <Head />
      <Preview>We received your application — Growth Journey Therapy</Preview>
      <Body style={{ backgroundColor: PAPER, margin: 0, padding: "24px 0", fontFamily: "Arial, Helvetica, sans-serif" }}>
        <Container style={{ maxWidth: 520, margin: "0 auto", backgroundColor: "#ffffff", borderRadius: 12, overflow: "hidden" }}>
          <Section style={{ backgroundColor: GREEN, padding: "22px 32px" }}>
            <Text style={{ margin: 0, color: "#ffffff", fontSize: 18, fontWeight: 700, letterSpacing: "0.2px" }}>
              Growth Journey Therapy
            </Text>
          </Section>
          <Section style={{ padding: "28px 32px 8px" }}>
            <Heading as="h1" style={{ margin: "0 0 14px", fontSize: 22, color: INK, fontWeight: 700 }}>
              Hi {name},
            </Heading>
            <Text style={{ margin: "0 0 16px", fontSize: 16, lineHeight: 1.6, color: INK }}>
              Thank you for applying to Growth Journey Therapy. We received your application, and someone from our
              team will be in touch.
            </Text>
            <Text style={{ margin: "0 0 16px", fontSize: 16, lineHeight: 1.6, color: INK }}>
              If you haven&apos;t already, please email your resume and a brief introduction to{" "}
              <Link href={`mailto:${resumeEmail}`} style={{ color: GREEN, fontWeight: 600 }}>
                {resumeEmail}
              </Link>
              . Tell us about your language fluency, availability, clinical interests, and where you are in your
              licensure journey.
            </Text>
          </Section>
          <Section style={{ padding: "18px 32px 26px" }}>
            <Hr style={{ borderColor: "#e7e2d6", margin: "6px 0 16px" }} />
            <Text style={{ margin: 0, fontSize: 15, lineHeight: 1.5, color: INK }}>
              Warmly,
              <br />
              The Growth Journey Therapy team
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
