import React from "react";
import { User, Calendar, Phone, AlertCircle } from "lucide-react";

/**
 * Patient identity fields: name, date, WhatsApp number.
 * Purely presentational — all state and validation live in usePatientForm.
 */
export default function PatientInformation({ form, errors, touched, onChange }) {
  return (
    <section className="section-card" aria-labelledby="patient-info-heading">
      <h2 id="patient-info-heading" className="section-heading">
        <User size={20} className="text-teal-500" aria-hidden="true" />
        Patient Information
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
        <div className="sm:col-span-2">
          <label htmlFor="patientName" className="field-label">
            Full Name <span className="text-vital-elevated">*</span>
          </label>
          <input
            id="patientName"
            type="text"
            autoComplete="name"
            value={form.patientName}
            onChange={(e) => onChange("patientName", e.target.value)}
            placeholder="e.g. Amara Chinwe Okafor"
            className={`field-input ${touched.patientName && errors.patientName ? "field-input-error" : ""}`}
            aria-invalid={Boolean(touched.patientName && errors.patientName)}
            aria-describedby={errors.patientName ? "patientName-error" : undefined}
          />
          {touched.patientName && errors.patientName && (
            <p id="patientName-error" className="field-error-text" role="alert">
              <AlertCircle size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
              {errors.patientName}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="date" className="field-label">
            <Calendar size={14} className="inline -mt-0.5 mr-1 text-ink-500" aria-hidden="true" />
            Date <span className="text-vital-elevated">*</span>
          </label>
          <input
            id="date"
            type="date"
            value={form.date}
            onChange={(e) => onChange("date", e.target.value)}
            className={`field-input ${touched.date && errors.date ? "field-input-error" : ""}`}
            aria-invalid={Boolean(touched.date && errors.date)}
            aria-describedby={errors.date ? "date-error" : undefined}
          />
          {touched.date && errors.date && (
            <p id="date-error" className="field-error-text" role="alert">
              <AlertCircle size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
              {errors.date}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="phoneNumber" className="field-label">
            <Phone size={14} className="inline -mt-0.5 mr-1 text-ink-500" aria-hidden="true" />
            WhatsApp Number
          </label>
          <input
            id="phoneNumber"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={form.phoneNumber}
            onChange={(e) => onChange("phoneNumber", e.target.value)}
            placeholder="+2348012345678"
            className={`field-input ${touched.phoneNumber && errors.phoneNumber ? "field-input-error" : ""}`}
            aria-invalid={Boolean(touched.phoneNumber && errors.phoneNumber)}
            aria-describedby="phoneNumber-hint"
          />
          <p id="phoneNumber-hint" className="mt-1.5 text-xs text-ink-500">
            Include the country code, e.g. +234 for Nigeria. Only required to send via WhatsApp.
          </p>
          {touched.phoneNumber && errors.phoneNumber && (
            <p id="phoneNumber-error" className="field-error-text" role="alert">
              <AlertCircle size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
              {errors.phoneNumber}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
