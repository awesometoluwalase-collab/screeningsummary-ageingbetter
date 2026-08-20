/**
 * Form validation utilities for the patient intake form.
 *
 * Returns a flat { fieldName: "message" } error map so components can look
 * up exactly the message relevant to the field they render, rather than
 * relying on alert()s or a single generic error banner.
 */

import { isValidWhatsAppNumber } from "./phone";

function isPositiveNumber(value) {
  if (value === "" || value === null || value === undefined) return false;
  const num = Number(value);
  return Number.isFinite(num) && num > 0;
}

/**
 * Validates the core patient form. Fields that are simply empty-but-optional
 * (like blood pressure, before any value has been typed) are not flagged —
 * only present-but-invalid values are.
 *
 * @param {object} form
 * @returns {Record<string, string>}
 */
export function validatePatientForm(form) {
  const errors = {};

  if (!form.patientName || !form.patientName.trim()) {
    errors.patientName = "Patient name is required.";
  }

  if (!form.date || !form.date.trim()) {
    errors.date = "Date is required.";
  }

  if (form.heightCm !== "" && !isPositiveNumber(form.heightCm)) {
    errors.heightCm = "Height must be a positive number.";
  }

  if (form.weightKg !== "" && !isPositiveNumber(form.weightKg)) {
    errors.weightKg = "Weight must be a positive number.";
  }

  if (form.systolic !== "" && !isPositiveNumber(form.systolic)) {
    errors.systolic = "Systolic pressure must be a positive number.";
  }

  if (form.diastolic !== "" && !isPositiveNumber(form.diastolic)) {
    errors.diastolic = "Diastolic pressure must be a positive number.";
  }

  if (form.phoneNumber && form.phoneNumber.trim() && !isValidWhatsAppNumber(form.phoneNumber)) {
    errors.phoneNumber = "Enter a valid international number, e.g. +2348012345678.";
  }

  return errors;
}

/**
 * Additional check required only when the user attempts to send via
 * WhatsApp: a phone number must be present (not just valid-if-present).
 * @param {object} form
 * @returns {string|null}
 */
export function validateForWhatsAppShare(form) {
  if (!form.phoneNumber || !form.phoneNumber.trim()) {
    return "Enter the patient's WhatsApp number before sharing.";
  }
  if (!isValidWhatsAppNumber(form.phoneNumber)) {
    return "This doesn't look like a valid international number, e.g. +2348012345678.";
  }
  return null;
}
