/**
 * BMI calculation utilities.
 *
 * Kept isolated from any component so the formula and category thresholds
 * can be reviewed, unit-tested, or swapped out (e.g. for a pediatric or
 * regional BMI standard) without touching any UI code.
 */

/**
 * Calculates Body Mass Index.
 * BMI = weight (kg) / height (m)^2
 *
 * Returns null for any missing, zero, negative, or non-finite input —
 * callers should treat null as "not enough valid data to calculate yet"
 * rather than an error.
 *
 * @param {number|string} weightKg
 * @param {number|string} heightCm
 * @returns {number|null} BMI rounded to 1 decimal place, or null if inputs are invalid
 */
export function calculateBMI(weightKg, heightCm) {
  const weight = Number(weightKg);
  const heightCmNum = Number(heightCm);

  if (
    !Number.isFinite(weight) ||
    !Number.isFinite(heightCmNum) ||
    weight <= 0 ||
    heightCmNum <= 0
  ) {
    return null;
  }

  const heightM = heightCmNum / 100;
  const bmi = weight / (heightM * heightM);

  if (!Number.isFinite(bmi) || bmi <= 0) return null;

  return Math.round(bmi * 10) / 10;
}

/**
 * BMI category thresholds (WHO standard adult classification).
 * Exported as data, not just logic, so a future clinic-specific
 * guideline swap only means editing this array.
 */
export const BMI_CATEGORIES = [
  { max: 18.5, label: "Underweight", tone: "info" },
  { max: 25, label: "Normal", tone: "normal" },
  { max: 30, label: "Overweight", tone: "warning" },
  { max: Infinity, label: "Obese", tone: "elevated" },
];

/**
 * Maps a BMI value to its category label.
 * @param {number|null} bmi
 * @returns {{ label: string, tone: string } | null}
 */
export function getBmiCategory(bmi) {
  if (bmi === null || bmi === undefined || !Number.isFinite(bmi)) return null;
  const match = BMI_CATEGORIES.find((cat) => bmi < cat.max);
  return match ? { label: match.label, tone: match.tone } : null;
}
