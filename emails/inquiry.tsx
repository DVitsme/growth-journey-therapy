import { ButtonLink, EmailLayout, Paragraph, SignOff, SmallPrint, Title } from "./layout";

type Locale = "en" | "es";

const t = {
  en: {
    preview: "Thank you for reaching out to Growth Journey Therapy.",
    greeting: (n: string) => `Hi ${n},`,
    // No reply-time promise, deliberately (2026-10-17): "as soon as possible", never a number of days.
    body: "Thank you for reaching out to Growth Journey Therapy. We received your message and will get back to you as soon as possible at the email or phone number you provided.",
    secure: "Whenever you're ready to begin, you can take the first step here:",
    cta: "Get Started",
    crisis:
      "If you are in crisis or experiencing a mental-health emergency, call or text 988 (Suicide & Crisis Lifeline) or call 911. Please don't wait for our reply.",
    signoff: "Warmly,",
    team: "The Growth Journey Therapy team",
  },
  es: {
    preview: "Gracias por comunicarte con Growth Journey Therapy.",
    greeting: (n: string) => `Hola ${n}:`,
    body: "Gracias por comunicarte con Growth Journey Therapy. Recibimos tu mensaje y te contactaremos lo antes posible al correo o teléfono que nos proporcionaste.",
    secure: "Cuando estés listo/a para comenzar, puedes dar el primer paso aquí:",
    cta: "Comenzar",
    crisis:
      "Si estás en crisis o atraviesas una emergencia de salud mental, llama o envía un mensaje de texto al 988 (Línea de Prevención del Suicidio y Crisis, atención en español) o llama al 911; por favor no esperes nuestra respuesta.",
    signoff: "Con cariño,",
    team: "El equipo de Growth Journey Therapy",
  },
} satisfies Record<Locale, Record<string, unknown>>;

/**
 * The contact form's auto-reply. Deliberately generic: it never echoes what the visitor wrote.
 * The "Get Started" button only appears with a `getStartedUrl`, which the action passes only while
 * online booking is on (lib/booking.ts). With booking off, its path would lead straight back to
 * the contact form the visitor has just sent.
 */
export function InquiryConfirmation({
  name,
  locale,
  getStartedUrl,
}: {
  name: string;
  locale: Locale;
  getStartedUrl?: string;
}) {
  const c = t[locale];
  return (
    <EmailLayout
      lang={locale}
      preview={c.preview}
      footer={
        <>
          <SmallPrint>{c.crisis}</SmallPrint>
          <SignOff signoff={c.signoff} team={c.team} />
        </>
      }
    >
      <Title>{c.greeting(name)}</Title>
      <Paragraph>{c.body}</Paragraph>
      {getStartedUrl && (
        <>
          <Paragraph style={{ margin: "0 0 14px" }}>{c.secure}</Paragraph>
          <ButtonLink href={getStartedUrl}>{c.cta}</ButtonLink>
        </>
      )}
    </EmailLayout>
  );
}
