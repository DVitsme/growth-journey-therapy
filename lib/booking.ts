/**
 * Online booking: the practice's Google Calendar appointment page, embedded at /schedule-now.
 *
 * OFF since 2026-10-17, at the owner's request: Google Calendar bookings arrived with no phone
 * number, and the free consultation is a phone call. Soft-off on purpose, because she may want
 * it back: the page and every link to it stay in place, and while this is false /schedule-now
 * redirects to /contact, whose form requires a phone number. Turning booking back on is this
 * one line; the redirect (next.config.ts), the sitemap entry and the contact auto-reply's
 * "Get Started" button all follow it.
 *
 * (Booking could also keep its phone numbers by adding a required "Phone number" item to the
 * appointment schedule's booking form in Google Calendar, which defaults to name and email.)
 */
export const ONLINE_BOOKING = false;
