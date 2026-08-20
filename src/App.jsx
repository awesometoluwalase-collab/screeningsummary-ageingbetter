import React, { useState } from "react";
import { Stethoscope, ShieldCheck } from "lucide-react";

import PatientInformation from "./components/PatientInformation";
import BMISection from "./components/BMISection";
import BloodPressureSection from "./components/BloodPressureSection";
import TestResults from "./components/TestResults";
import PatientSummary from "./components/PatientSummary";
import ShareConfirmationModal from "./components/ShareConfirmationModal";
import { useToast } from "./components/Toast";

import { usePatientForm } from "./hooks/usePatientForm";
import { savePatientRecord } from "./utils/storage";
import { downloadPatientSummaryPdf } from "./utils/pdfGenerator";
import { shareViaWhatsApp } from "./utils/whatsapp";
import { validateForWhatsAppShare } from "./utils/validation";

export default function App() {
  const {
    form,
    touched,
    updateField,
    addTestRow,
    removeTestRow,
    updateTestRow,
    loadRecord,
    bmi,
    bmiCategory,
    bloodPressure,
    errors,
    isFormValid,
    buildRecord,
  } = usePatientForm();

  const { showToast } = useToast();

  const [isSaving, setIsSaving] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [whatsAppError, setWhatsAppError] = useState(null);

  const record = buildRecord();

  function handleSave() {
    setIsSaving(true);
    try {
      const result = savePatientRecord(record);
      if (result.success) {
        loadRecord(result.record);
        showToast("Patient record saved.", "success");
      } else {
        showToast("Couldn't save the record. Please try again.", "error");
      }
    } finally {
      setIsSaving(false);
    }
  }

  function handleGeneratePdf() {
    setIsGeneratingPdf(true);
    try {
      const success = downloadPatientSummaryPdf(record);
      if (success) {
        showToast("PDF generated and downloaded.", "success");
      } else {
        showToast("PDF generation failed. Please try again.", "error");
      }
    } finally {
      setIsGeneratingPdf(false);
    }
  }

  function handleOpenShareModal() {
    const validationMessage = validateForWhatsAppShare(form);
    if (validationMessage) {
      setWhatsAppError(validationMessage);
      showToast(validationMessage, "error");
      return;
    }
    setWhatsAppError(null);
    setIsShareModalOpen(true);
  }

  function handleConfirmShare() {
    setIsShareModalOpen(false);
    const result = shareViaWhatsApp({
      patientName: record.patientName,
      date: record.date,
      phoneNumber: record.phoneNumber,
      downloadPdf: () => downloadPatientSummaryPdf(record),
    });

    if (result.success) {
      showToast(
        "PDF downloaded and WhatsApp opened. Attach the PDF manually before sending.",
        "success",
        6500
      );
    } else if (result.reason === "popup_blocked") {
      showToast(
        "The PDF downloaded, but WhatsApp couldn't open automatically. Please allow pop-ups and try again, or open web.whatsapp.com manually.",
        "error",
        7000
      );
    } else if (result.reason === "pdf_generation_failed") {
      showToast("PDF generation failed, so WhatsApp wasn't opened. Please try again.", "error");
    } else {
      showToast("Enter a valid WhatsApp number before sharing.", "error");
    }
  }

  return (
    <div className="min-h-screen bg-surface-50">
      <header className="border-b border-ink-100 bg-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-5 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-500 text-white shadow-sm">
            <Stethoscope size={22} aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-display text-xl font-semibold text-ink-900 leading-tight">
              Clinic Patient Summary
            </h1>
            <p className="text-sm text-ink-500">Vitals intake &amp; shareable health report</p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 sm:px-6 py-6 sm:py-8 space-y-5">
        <PatientInformation form={form} errors={errors} touched={touched} onChange={updateField} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <BMISection
            form={form}
            bmi={bmi}
            bmiCategory={bmiCategory}
            errors={errors}
            touched={touched}
            onChange={updateField}
          />
          <BloodPressureSection
            form={form}
            bloodPressure={bloodPressure}
            errors={errors}
            touched={touched}
            onChange={updateField}
          />
        </div>

        <TestResults
          testResults={form.testResults}
          onAdd={addTestRow}
          onRemove={removeTestRow}
          onUpdate={updateTestRow}
        />

        <PatientSummary
          record={record}
          isFormValid={isFormValid}
          isSaving={isSaving}
          isGeneratingPdf={isGeneratingPdf}
          onSave={handleSave}
          onGeneratePdf={handleGeneratePdf}
          onSendWhatsApp={handleOpenShareModal}
        />

        <p className="flex items-start gap-2 text-xs text-ink-300 px-1">
          <ShieldCheck size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
          Records are stored locally in this browser for this prototype only. This is not a
          substitute for a secure clinical record system — see README.md before handling real
          patient data.
        </p>
      </main>

      {isShareModalOpen && (
        <ShareConfirmationModal
          patientName={record.patientName}
          phoneNumber={record.phoneNumber}
          date={record.date}
          onCancel={() => setIsShareModalOpen(false)}
          onConfirm={handleConfirmShare}
        />
      )}
    </div>
  );
}
