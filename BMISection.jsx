import React from "react";
import { Ruler, Scale, AlertCircle } from "lucide-react";

const CATEGORY_BADGE_STYLES = {
  info: "bg-clinicalBlue-50 text-clinicalBlue-600",
  normal: "bg-vital-normalBg text-vital-normal",
  warning: "bg-amber-50 text-amber-700",
  elevated: "bg-vital-elevatedBg text-vital-elevated",
};

/**
 * Height / weight inputs plus a live BMI readout and category badge.
 * BMI itself is calculated upstream (usePatientForm) — this component only
 * displays it, so it never risks drifting out of sync with the real value.
 */
export default function BMISection({ form, bmi, bmiCategory, errors, touched, onChange }) {
  const badgeClass = bmiCategory
    ? CATEGORY_BADGE_STYLES[bmiCategory.tone] || CATEGORY_BADGE_STYLES.info
    : "bg-ink-100 text-ink-500";

  return (
    <section className="section-card" aria-labelledby="bmi-heading">
      <h2 id="bmi-heading" className="section-heading">
        <Scale size={20} className="text-teal-500" aria-hidden="true" />
        Body Mass Index (BMI)
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 mb-5">
        <div>
          <label htmlFor="heightCm" className="field-label">
            <Ruler size={14} className="inline -mt-0.5 mr-1 text-ink-500" aria-hidden="true" />
            Height (cm)
          </label>
          <input
            id="heightCm"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.1"
            value={form.heightCm}
            onChange={(e) => onChange("heightCm", e.target.value)}
            placeholder="e.g. 175"
            className={`field-input ${touched.heightCm && errors.heightCm ? "field-input-error" : ""}`}
            aria-invalid={Boolean(touched.heightCm && errors.heightCm)}
            aria-describedby={errors.heightCm ? "heightCm-error" : undefined}
          />
          {touched.heightCm && errors.heightCm && (
            <p id="heightCm-error" className="field-error-text" role="alert">
              <AlertCircle size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
              {errors.heightCm}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="weightKg" className="field-label">
            <Scale size={14} className="inline -mt-0.5 mr-1 text-ink-500" aria-hidden="true" />
            Weight (kg)
          </label>
          <input
            id="weightKg"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.1"
            value={form.weightKg}
            onChange={(e) => onChange("weightKg", e.target.value)}
            placeholder="e.g. 70"
            className={`field-input ${touched.weightKg && errors.weightKg ? "field-input-error" : ""}`}
            aria-invalid={Boolean(touched.weightKg && errors.weightKg)}
            aria-describedby={errors.weightKg ? "weightKg-error" : undefined}
          />
          {touched.weightKg && errors.weightKg && (
            <p id="weightKg-error" className="field-error-text" role="alert">
              <AlertCircle size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
              {errors.weightKg}
            </p>
          )}
        </div>
      </div>

      <div
        className="flex flex-wrap items-center gap-3 rounded-xl bg-surface-50 border border-ink-100 px-4 py-3.5"
        aria-live="polite"
      >
        <span className="text-sm font-medium text-ink-500">BMI</span>
        <span className="readout-chip">
          <span className="text-lg font-semibold tabular-nums">
            {bmi !== null ? bmi.toFixed(1) : "—"}
          </span>
          <span className="text-xs text-white/60">kg/m²</span>
        </span>
        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${badgeClass}`}>
          {bmiCategory ? bmiCategory.label : "Enter height & weight"}
        </span>
      </div>
    </section>
  );
}
