import { EmailLayout, InlineLink, Paragraph, SignOff, Title } from "./layout";

/**
 * Auto-reply to a careers applicant, the counterpart of InquiryConfirmation (emails/inquiry.tsx):
 * same layout, and like it, no echo of what they submitted. English only, as the careers page is.
 * The form cannot take a resume, so the address for it is named in the text rather than left to a
 * Reply-To the applicant cannot see. It promises contact, never a time.
 */
export function ApplicationConfirmation({ name, resumeEmail }: { name: string; resumeEmail: string }) {
  return (
    <EmailLayout
      lang="en"
      preview="We received your application — Growth Journey Therapy"
      footer={<SignOff signoff="Warmly," team="The Growth Journey Therapy team" />}
    >
      <Title>Hi {name},</Title>
      <Paragraph>
        Thank you for applying to Growth Journey Therapy. We received your application, and someone from our team
        will be in touch.
      </Paragraph>
      <Paragraph>
        If you haven&apos;t already, please email your resume and a brief introduction to{" "}
        <InlineLink href={`mailto:${resumeEmail}`}>{resumeEmail}</InlineLink>. Tell us about your language fluency,
        availability, clinical interests, and where you are in your licensure journey.
      </Paragraph>
    </EmailLayout>
  );
}
