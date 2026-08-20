/**
 * Phone number utilities for WhatsApp sharing.
 *
 * WhatsApp's click-to-chat URL format (https://wa.me/<number>) requires the
 * number in full international format with no leading "+", spaces, or
 * punctuation. These helpers normalize user input and give a practical
 * (not exhaustive/E.164-certified) validity check suitable for a clinic
 * front-desk workflow.
 */

/**
 * Strips everything except digits and a leading "+".
 * @param {string} raw
 * @returns {string}
 */
export function cleanPhoneInput(raw) {
  if (!raw) return "";
  const trimmed = raw.trim();
  const hasPlus = trimmed.startsWith("+");
  const digitsOnly = trimmed.replace(/[^\d]/g, "");
  return hasPlus ? `+${digitsOnly}` : digitsOnly;
}

/**
 * Validates that a phone number looks like a plausible international
 * WhatsApp number: optional leading "+", followed by 8–15 digits
 * (the ITU E.164 length range), e.g. +2348012345678.
 *
 * @param {string} raw
 * @returns {boolean}
 */
export function isValidWhatsAppNumber(raw) {
  const cleaned = cleanPhoneInput(raw);
  return /^\+?\d{8,15}$/.test(cleaned);
}

/**
 * Converts a validated phone number into the digits-only format
 * required by the wa.me URL scheme (no leading "+").
 *
 * @param {string} raw
 * @returns {string}
 */
export function toWhatsAppDigits(raw) {
  const cleaned = cleanPhoneInput(raw);
  return cleaned.replace(/^\+/, "");
}
