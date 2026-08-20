/**
 * Blood pressure classification utilities.
 *
 * This first version intentionally implements only a simple two-way
 * "Normal" / "Elevated" split, as scoped for the prototype. It is
 * structured as a small ordered rule table specifically so a future
 * iteration can drop in the full clinical guideline (e.g. AHA's
 * Normal / Elevated / Stage 1 / Stage 2 / Hypertensive Crisis ladder)
 * by editing BP_RULES below — no caller code should need to change.
 *
 * IMPORTANT: this is an informational classification for clinic workflow
 * convenience, not a medical diagnosis. UI surfaces using this must keep
 * that disclaimer visible.
 */

/**
 * Ordered rule table, most severe first. Each rule's `test` receives the
 * numeric systolic/diastolic pair and returns true if it matches.
 */
export const BP_RULES = [
  {
    status: "elevated",
    label: "Elevated",
    tone: "elevated",
    test: (systolic, diastolic) => systolic >= 120 || diastolic >= 80,
  },
  {
    status: "normal",
    label: "Normal",
    tone: "normal",
    test: (systolic, diastolic) => systolic < 120 && diastolic < 80,
  },
];

/**
 * Classifies a blood pressure reading.
 *
 * @param {number|string} systolic
 * @param {number|string} diastolic
 * @returns {{ status: string, label: string, tone: string } | null}
 *   null when either value is missing, non-numeric, zero, or negative.
 */
export function classifyBloodPressure(systolic, diastolic) {
  const sys = Number(systolic);
  const dia = Number(diastolic);

  if (!Number.isFinite(sys) || !Number.isFinite(dia) || sys <= 0 || dia <= 0) {
    return null;
  }

  const rule = BP_RULES.find((r) => r.test(sys, dia));
  if (!rule) return null;

  return { status: rule.status, label: rule.label, tone: rule.tone };
}

/**
 * Formats a systolic/diastolic pair as the familiar "120 / 80 mmHg" string.
 * @param {number|string} systolic
 * @param {number|string} diastolic
 * @returns {string}
 */
export function formatBloodPressureReading(systolic, diastolic) {
  const sys = Number(systolic);
  const dia = Number(diastolic);
  if (!Number.isFinite(sys) || !Number.isFinite(dia) || sys <= 0 || dia <= 0) {
    return "— / — mmHg";
  }
  return `${sys} / ${dia} mmHg`;
}
