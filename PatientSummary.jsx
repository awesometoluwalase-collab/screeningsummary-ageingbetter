import React from "react";
import {
  FileCheck2,
  User,
  Calendar,
  Phone,
  Ruler,
  Scale,
  HeartPulse,
  ClipboardList,
  Save,
  FileDown,
  Send,
} from "lucide-react";
import { formatBloodPressureReading } from "../utils/bloodPressure";

function SummaryRow({ label, value }) {
  return (
    <div className="flex items-center justify-between py-1.5 text-sm">
      <span className="text-ink-500">{label}</span>
      <span className="font-medium text-ink-900 text-right">{value || "—"}</span>
    </div>
  );
}

function SummaryBlock({ icon: Icon, title, children }) {
  return (
    <div className="rounded-xl border border-ink-100 bg-surface-50 p-4">
      <div className="flex items-center gap-2 mb-2 text-ink-700 font-semibold text-sm">
        <Icon size={16} className="text-teal-500" aria-hidden="true" />
        {title}
      </div>
      {children}
    </div>
  );
}

/**
 * Read-only recap of the full record, plus the Save / Generate PDF /
 * Send via WhatsApp actions. Purely presentational — App.jsx supplies the
 * assembled record and the click handlers.
 */
export default function PatientSummary({
  record,
  isFormValid,
  isSaving,
  isGeneratingPdf,
  onSave,
  onGeneratePdf,
  onSendWhatsApp,
}) {
  const filledTests = record.testResults.filter((t) => t.testName || t.result);

  return (
    <section className="section-card" aria-labelledby="summary-heading">
      <h2 id="summary-heading" className="section-heading">
        <FileCheck2 size={20} className="text-teal-500" aria-hidden="true" />
        Patient Summary
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
        <SummaryBlock icon={User} title="Patient">
          <SummaryRow label="Name" value={record.patientName} />
          <SummaryRow label="Date" value={record.date} />
          <SummaryRow label="WhatsApp" value={record.phoneNumber} />
        </SummaryBlock>

        <SummaryBlock icon={Scale} title="Body Measurements">
          <SummaryRow label="Height" value={record.heightCm ? `${record.heightCm} cm` : ""} />
          <SummaryRow label="Weight" value={record.weightKg ? `${record.weightKg} kg` : ""} />
          <SummaryRow label="BMI" value={record.bmi ? record.bmi.toFixed(1) : ""} />
          <SummaryRow label="Category" value={record.bmiCategory} />
        </SummaryBlock>

        <SummaryBlock icon={HeartPulse} title="Blood Pressure">
          <SummaryRow
            label="Reading"
            value={formatBloodPressureReading(record.systolic, record.diastolic)}
          />
          <SummaryRow label="Status" value={record.bloodPressureStatus} />
        </SummaryBlock>

        <SummaryBlock icon={ClipboardList} title="Test Results">
          {filledTests.length === 0 ? (
            <p className="text-sm text-ink-300 italic">No test results entered.</p>
          ) : (
            filledTests.map((t) => (
              <SummaryRow key={t.id} label={t.testName || "—"} value={t.result} />
            ))
          )}
        </SummaryBlock>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          onClick={onSave}
          disabled={!isFormValid || isSaving}
          className="btn-outline flex-1"
        >
          <Save size={18} aria-hidden="true" />
          {isSaving ? "Saving…" : "Save Patient Record"}
        </button>
        <button
          type="button"
          onClick={onGeneratePdf}
          disabled={!isFormValid || isGeneratingPdf}
          className="btn-secondary flex-1"
        >
          <FileDown size={18} aria-hidden="true" />
          {isGeneratingPdf ? "Generating…" : "Generate PDF"}
        </button>
        <button
          type="button"
          onClick={onSendWhatsApp}
          disabled={!isFormValid}
          className="btn-primary flex-1"
        >
          <Send size={18} aria-hidden="true" />
          Send via WhatsApp
        </button>
      </div>
      {!isFormValid && (
        <p className="mt-3 text-sm text-vital-elevated">
          Please fix the highlighted fields above before saving or sharing.
        </p>
      )}
    </section>
  );
}
