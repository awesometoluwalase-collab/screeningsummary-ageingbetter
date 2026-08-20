import React from "react";
import { HeartPulse, CheckCircle2, AlertTriangle, AlertCircle, Info } from "lucide-react";
import { formatBloodPressureReading } from "../utils/bloodPressure";

/**
 * Systolic / diastolic inputs plus an automatic Normal/Elevated status
 * indicator. The classification itself comes from utils/bloodPressure.js —
 * this component never encodes the thresholds, only how to display them.
 */
export default function BloodPressureSection({ form, bloodPressure, errors, touched, onChange }) {
  const isElevated = bloodPressure?.status === "elevated";
  const isNormal = bloodPressure?.status === "normal";

  return (
    <section className="section-card" aria-labelledby="bp-heading">
      <h2 id="bp-heading" className="section-heading">
        <HeartPulse size={20} className="text-teal-500" aria-hidden="true" />
        Blood Pressure
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 mb-5">
        <div>
          <label htmlFor="systolic" className="field-label">
            Systolic (mmHg)
          </label>
          <input
            id="systolic"
            type="number"
            inputMode="numeric"
            min="0"
            value={form.systolic}
            onChange={(e) => onChange("systolic", e.target.value)}
            placeholder="e.g. 118"
            className={`field-input ${touched.systolic && errors.systolic ? "field-input-error" : ""}`}
            aria-invalid={Boolean(touched.systolic && errors.systolic)}
            aria-describedby={errors.systolic ? "systolic-error" : undefined}
          />
          {touched.systolic && errors.systolic && (
            <p id="systolic-error" className="field-error-text" role="alert">
              <AlertCircle size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
              {errors.systolic}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="diastolic" className="field-label">
            Diastolic (mmHg)
          </label>
          <input
            id="diastolic"
            type="number"
            inputMode="numeric"
            min="0"
            value={form.diastolic}
            onChange={(e) => onChange("diastolic", e.target.value)}
            placeholder="e.g. 76"
            className={`field-input ${touched.diastolic && errors.diastolic ? "field-input-error" : ""}`}
            aria-invalid={Boolean(touched.diastolic && errors.diastolic)}
            aria-describedby={errors.diastolic ? "diastolic-error" : undefined}
          />
          {touched.diastolic && errors.diastolic && (
            <p id="diastolic-error" className="field-error-text" role="alert">
              <AlertCircle size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
              {errors.diastolic}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-3">
        <span className="text-sm font-medium text-ink-500">Reading</span>
        <span className="readout-chip">
          <span className="text-lg font-semibold tabular-nums">
            {formatBloodPressureReading(form.systolic, form.diastolic)}
          </span>
        </span>
      </div>

      <div
        className={`flex items-start gap-3 rounded-xl border px-4 py-3.5 ${
          isElevated
            ? "bg-vital-elevatedBg border-vital-elevated/20"
            : isNormal
            ? "bg-vital-normalBg border-vital-normal/20"
            : "bg-surface-50 border-ink-100"
        }`}
        aria-live="polite"
      >
        {isElevated && (
          <AlertTriangle size={22} className="mt-0.5 shrink-0 text-vital-elevated" aria-hidden="true" />
        )}
        {isNormal && (
          <CheckCircle2 size={22} className="mt-0.5 shrink-0 text-vital-normal" aria-hidden="true" />
        )}
        {!isElevated && !isNormal && (
          <HeartPulse size={22} className="mt-0.5 shrink-0 text-ink-300" aria-hidden="true" />
        )}
        <div>
          <p
            className={`font-semibold ${
              isElevated ? "text-vital-elevated" : isNormal ? "text-vital-normal" : "text-ink-500"
            }`}
          >
            {isElevated ? "Elevated" : isNormal ? "Normal" : "Enter systolic & diastolic values"}
          </p>
          <p className="mt-1 flex items-start gap-1 text-xs text-ink-500">
            <Info size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
            For informational purposes only. This is not a medical diagnosis — please have a
            qualified healthcare professional interpret this reading.
          </p>
        </div>
      </div>
    </section>
  );
}
