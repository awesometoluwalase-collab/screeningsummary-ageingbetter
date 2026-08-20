/**
 * Patient summary PDF generation, built on jsPDF.
 *
 * Kept separate from any component so the report layout can be redesigned
 * (e.g. once real clinic branding/logo assets exist) without touching form
 * or state logic.
 */

import { jsPDF } from "jspdf";
import { formatBloodPressureReading } from "./bloodPressure";
import { ageingBetterLogoBase64 } from "../assets/ageingBetterLogoBase64";

const PAGE_MARGIN = 48;
const PAGE_WIDTH = 595.28; // A4 in points
const PAGE_HEIGHT = 841.89;
const CONTENT_WIDTH = PAGE_WIDTH - PAGE_MARGIN * 2;

const COLOR_INK = "#0F1D2A";
const COLOR_SECONDARY = "#5B7280";
const COLOR_TEAL = "#0E7C86";
const COLOR_RULE = "#E4EAEE";

/**
 * Sanitizes a string for safe use inside a downloaded filename.
 * @param {string} value
 * @returns {string}
 */
function sanitizeForFilename(value) {
  return (value || "")
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "") || "Unnamed";
}

/**
 * Builds the "John_Doe_2026-08-17_Health_Report.pdf" style filename.
 * @param {string} patientName
 * @param {string} date
 * @returns {string}
 */
export function buildReportFilename(patientName, date) {
  const namePart = sanitizeForFilename(patientName);
  const datePart = sanitizeForFilename(date || new Date().toISOString().slice(0, 10));
  return `${namePart}_${datePart}_Health_Report.pdf`;
}

function ensureSpace(doc, cursorY, neededHeight) {
  if (cursorY + neededHeight > PAGE_HEIGHT - PAGE_MARGIN - 40) {
    doc.addPage();
    return PAGE_MARGIN;
  }
  return cursorY;
}

function drawSectionLabel(doc, text, y) {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(COLOR_TEAL);
  doc.text(text.toUpperCase(), PAGE_MARGIN, y);
  doc.setDrawColor(COLOR_RULE);
  doc.setLineWidth(1);
  doc.line(PAGE_MARGIN, y + 6, PAGE_WIDTH - PAGE_MARGIN, y + 6);
  return y + 24;
}

function drawKeyValueRow(doc, label, value, y) {
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.setTextColor(COLOR_SECONDARY);
  doc.text(label, PAGE_MARGIN, y);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(COLOR_INK);
  doc.text(String(value ?? "—"), PAGE_MARGIN + 170, y);
  return y + 20;
}

/**
 * Generates the patient summary PDF document (does not trigger download).
 * @param {import("./storage").PatientRecord} record
 * @returns {jsPDF}
 */
export function generatePatientSummaryDoc(record) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  let y = PAGE_MARGIN;

  // --- Header / clinic branding -------------------------------------
  const headerHeight = 64;
  doc.setDrawColor(COLOR_RULE);
  doc.setFillColor("#F6FAFB");
  doc.rect(PAGE_MARGIN, y, CONTENT_WIDTH, headerHeight, "F");

  const logoSize = 44;
  const logoX = PAGE_MARGIN + 12;
  const logoY = y + (headerHeight - logoSize) / 2;
  try {
    doc.addImage(ageingBetterLogoBase64, "PNG", logoX, logoY, logoSize, logoSize);
  } catch (err) {
    // If the logo asset ever fails to decode, keep generating the report —
    // a missing logo shouldn't block a clinic from producing a summary.
    console.warn("Logo image could not be embedded in the PDF.");
  }

  const brandTextX = logoX + logoSize + 14;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.setTextColor(COLOR_INK);
  doc.text("Ageing Better", brandTextX, y + headerHeight / 2 - 3);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(COLOR_TEAL);
  doc.text("Clinical Summary", brandTextX, y + headerHeight / 2 + 14);
  y += headerHeight + 24;

  const generatedAt = new Date();
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(COLOR_SECONDARY);
  doc.text(
    `Generated ${generatedAt.toLocaleDateString()} at ${generatedAt.toLocaleTimeString()}`,
    PAGE_MARGIN,
    y
  );
  y += 26;

  // --- Patient details ------------------------------------------------
  y = drawSectionLabel(doc, "Patient Details", y);
  y = drawKeyValueRow(doc, "Patient Name", record.patientName, y);
  y = drawKeyValueRow(doc, "Report Date", record.date, y);
  if (record.phoneNumber) {
    y = drawKeyValueRow(doc, "WhatsApp Number", record.phoneNumber, y);
  }
  y += 10;

  // --- Vitals: height / weight / BMI ----------------------------------
  y = ensureSpace(doc, y, 120);
  y = drawSectionLabel(doc, "Body Measurements", y);
  y = drawKeyValueRow(doc, "Height", record.heightCm ? `${record.heightCm} cm` : "—", y);
  y = drawKeyValueRow(doc, "Weight", record.weightKg ? `${record.weightKg} kg` : "—", y);
  y = drawKeyValueRow(doc, "BMI", record.bmi ? record.bmi.toFixed(1) : "—", y);
  y = drawKeyValueRow(doc, "BMI Category", record.bmiCategory || "—", y);
  y += 10;

  // --- Blood pressure ---------------------------------------------------
  y = ensureSpace(doc, y, 110);
  y = drawSectionLabel(doc, "Blood Pressure", y);
  y = drawKeyValueRow(
    doc,
    "Reading",
    formatBloodPressureReading(record.systolic, record.diastolic),
    y
  );
  y = drawKeyValueRow(doc, "Status", record.bloodPressureStatus || "—", y);
  doc.setFont("helvetica", "italic");
  doc.setFontSize(8.5);
  doc.setTextColor(COLOR_SECONDARY);
  doc.text(
    "Informational only. Interpretation should be provided by a qualified healthcare professional.",
    PAGE_MARGIN,
    y
  );
  y += 26;

  // --- Test results table ------------------------------------------------
  y = ensureSpace(doc, y, 80);
  y = drawSectionLabel(doc, "Test Results", y);

  const results = (record.testResults || []).filter(
    (t) => (t.testName && t.testName.trim()) || (t.result && t.result.trim())
  );

  if (results.length === 0) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(10.5);
    doc.setTextColor(COLOR_SECONDARY);
    doc.text("No test results recorded.", PAGE_MARGIN, y);
    y += 20;
  } else {
    const col1X = PAGE_MARGIN;
    const col2X = PAGE_MARGIN + CONTENT_WIDTH * 0.5;
    const rowHeight = 22;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(COLOR_SECONDARY);
    doc.text("TEST NAME", col1X, y);
    doc.text("RESULT", col2X, y);
    y += 8;
    doc.setDrawColor(COLOR_RULE);
    doc.line(PAGE_MARGIN, y, PAGE_WIDTH - PAGE_MARGIN, y);
    y += 16;

    results.forEach((test, index) => {
      y = ensureSpace(doc, y, rowHeight);
      if (index % 2 === 1) {
        doc.setFillColor("#F6FAFB");
        doc.rect(PAGE_MARGIN, y - 14, CONTENT_WIDTH, rowHeight, "F");
      }
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10.5);
      doc.setTextColor(COLOR_INK);
      doc.text(test.testName || "—", col1X + 2, y);
      doc.text(test.result || "—", col2X + 2, y);
      y += rowHeight;
    });
  }

  // --- Footer on every page -----------------------------------------
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8);
    doc.setTextColor(COLOR_SECONDARY);
    doc.text(
      "This report is intended for informational and clinical record purposes.",
      PAGE_MARGIN,
      PAGE_HEIGHT - PAGE_MARGIN + 16
    );
    doc.text(`Page ${i} of ${pageCount}`, PAGE_WIDTH - PAGE_MARGIN - 60, PAGE_HEIGHT - PAGE_MARGIN + 16);
  }

  return doc;
}

/**
 * Generates and immediately downloads the patient summary PDF.
 * @param {import("./storage").PatientRecord} record
 * @returns {boolean} true on success
 */
export function downloadPatientSummaryPdf(record) {
  try {
    const doc = generatePatientSummaryDoc(record);
    const filename = buildReportFilename(record.patientName, record.date);
    doc.save(filename);
    return true;
  } catch (err) {
    console.warn("PDF generation failed.");
    return false;
  }
}
