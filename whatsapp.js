/**
 * WhatsApp sharing service.
 *
 * BROWSER LIMITATION — READ BEFORE MODIFYING:
 * A normal web page cannot programmatically attach a locally generated file
 * to a WhatsApp chat. WhatsApp's public "click-to-chat" URL
 * (https://wa.me/<number>?text=<message>) only opens a chat with a
 * pre-filled text message — it has no parameter for attaching media. So the
 * practical browser-only flow this module implements is:
 *   1. Download the generated PDF to the clinic device.
 *   2. Open the patient's WhatsApp chat with a pre-filled message.
 *   3. Ask the clinic staff member to manually attach the just-downloaded
 *      PDF inside WhatsApp before hitting send.
 * This module never claims the PDF was actually sent — only that it was
 * downloaded and the chat was opened, which is the truth.
 *
 * FUTURE PRODUCTION PATH:
 * Once a backend exists, replace the body of `shareViaWhatsApp` with a call
 * to your own API endpoint (e.g. POST /api/whatsapp/send-report) that:
 *   1. Receives the patient report data or a reference to the generated PDF.
 *   2. Authenticates server-side with the official WhatsApp Business/Cloud API
 *      using a permanent access token stored ONLY in server environment
 *      variables — never in frontend code, bundles, or browser storage.
 *   3. Uploads the PDF as media via the Cloud API's media endpoint.
 *   4. Sends the templated message + media to the patient's number.
 *   5. Returns a { success, messageId } style response for the UI to show.
 * Because every call site in the UI already goes through this module's
 * exported functions, that swap should not require touching any component.
 */

import { isValidWhatsAppNumber, toWhatsAppDigits } from "./phone";

/**
 * Builds the pre-filled WhatsApp message text for a patient report.
 * @param {{ patientName: string, date: string }} params
 * @returns {string}
 */
export function buildWhatsAppMessage({ patientName, date }) {
  const name = patientName?.trim() || "Patient";
  const reportDate = date || new Date().toISOString().slice(0, 10);
  return `Hello ${name}, attached is your clinic health summary for ${reportDate}.`;
}

/**
 * Builds the wa.me click-to-chat URL for a given number and message.
 * @param {string} phoneNumber
 * @param {string} message
 * @returns {string|null} null if the phone number is not valid
 */
export function buildWhatsAppChatUrl(phoneNumber, message) {
  if (!isValidWhatsAppNumber(phoneNumber)) return null;
  const digits = toWhatsAppDigits(phoneNumber);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/**
 * Current (prototype) implementation of "send via WhatsApp": downloads the
 * PDF and opens the chat window. Returns a result object describing exactly
 * what happened, so the UI can be honest with the clinic user about the
 * manual attachment step.
 *
 * @param {{
 *   patientName: string,
 *   date: string,
 *   phoneNumber: string,
 *   downloadPdf: () => boolean,
 * }} params
 * @returns {{ success: boolean, chatOpened: boolean, reason?: string }}
 */
export function shareViaWhatsApp({ patientName, date, phoneNumber, downloadPdf }) {
  if (!isValidWhatsAppNumber(phoneNumber)) {
    return { success: false, chatOpened: false, reason: "invalid_number" };
  }

  const message = buildWhatsAppMessage({ patientName, date });
  const chatUrl = buildWhatsAppChatUrl(phoneNumber, message);
  if (!chatUrl) {
    return { success: false, chatOpened: false, reason: "invalid_number" };
  }

  let pdfDownloaded = false;
  try {
    pdfDownloaded = downloadPdf();
  } catch (err) {
    return { success: false, chatOpened: false, reason: "pdf_generation_failed" };
  }

  const chatWindow = window.open(chatUrl, "_blank", "noopener,noreferrer");
  const chatOpened = Boolean(chatWindow);

  if (!chatOpened) {
    return {
      success: false,
      chatOpened: false,
      reason: "popup_blocked",
      pdfDownloaded,
    };
  }

  return { success: true, chatOpened: true, pdfDownloaded };
}
