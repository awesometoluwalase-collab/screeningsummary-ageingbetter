import { useMemo, useState, useCallback } from "react";
import { calculateBMI, getBmiCategory } from "../utils/bmi";
import { classifyBloodPressure } from "../utils/bloodPressure";
import { validatePatientForm } from "../utils/validation";
import { generateId } from "../utils/storage";

function emptyTestRow() {
  return { id: generateId(), testName: "", result: "" };
}

const initialForm = {
  id: generateId(),
  patientName: "",
  date: new Date().toISOString().slice(0, 10),
  phoneNumber: "",
  heightCm: "",
  weightKg: "",
  systolic: "",
  diastolic: "",
  testResults: [emptyTestRow()],
  createdAt: null,
};

/**
 * Owns all patient-intake form state and derives the calculated clinical
 * fields (BMI, BMI category, blood pressure status) reactively via
 * useMemo, so every consumer always reads consistent, up-to-date values
 * without needing a "Calculate" button.
 */
export function usePatientForm() {
  const [form, setForm] = useState(initialForm);
  const [touched, setTouched] = useState({});

  const updateField = useCallback((field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setTouched((prev) => ({ ...prev, [field]: true }));
  }, []);

  const addTestRow = useCallback(() => {
    setForm((prev) => ({
      ...prev,
      testResults: [...prev.testResults, emptyTestRow()],
    }));
  }, []);

  const removeTestRow = useCallback((id) => {
    setForm((prev) => ({
      ...prev,
      testResults:
        prev.testResults.length > 1
          ? prev.testResults.filter((row) => row.id !== id)
          : prev.testResults,
    }));
  }, []);

  const updateTestRow = useCallback((id, field, value) => {
    setForm((prev) => ({
      ...prev,
      testResults: prev.testResults.map((row) =>
        row.id === id ? { ...row, [field]: value } : row
      ),
    }));
  }, []);

  const resetForm = useCallback(() => {
    setForm({ ...initialForm, id: generateId(), testResults: [emptyTestRow()] });
    setTouched({});
  }, []);

  const loadRecord = useCallback((record) => {
    setForm({
      ...record,
      heightCm: record.heightCm ?? "",
      weightKg: record.weightKg ?? "",
      systolic: record.systolic ?? "",
      diastolic: record.diastolic ?? "",
      testResults:
        record.testResults && record.testResults.length > 0
          ? record.testResults
          : [emptyTestRow()],
    });
    setTouched({});
  }, []);

  // --- Derived clinical values, recomputed only when their inputs change ---
  const bmi = useMemo(() => calculateBMI(form.weightKg, form.heightCm), [
    form.weightKg,
    form.heightCm,
  ]);

  const bmiCategory = useMemo(() => getBmiCategory(bmi), [bmi]);

  const bloodPressure = useMemo(
    () => classifyBloodPressure(form.systolic, form.diastolic),
    [form.systolic, form.diastolic]
  );

  const errors = useMemo(() => validatePatientForm(form), [form]);

  const isFormValid = useMemo(() => Object.keys(errors).length === 0, [errors]);

  /** Assembles the full record object matching the storage/PDF data model. */
  const buildRecord = useCallback(
    () => ({
      id: form.id,
      patientName: form.patientName.trim(),
      date: form.date,
      phoneNumber: form.phoneNumber.trim(),
      heightCm: form.heightCm === "" ? null : Number(form.heightCm),
      weightKg: form.weightKg === "" ? null : Number(form.weightKg),
      bmi,
      bmiCategory: bmiCategory?.label ?? null,
      systolic: form.systolic === "" ? null : Number(form.systolic),
      diastolic: form.diastolic === "" ? null : Number(form.diastolic),
      bloodPressureStatus: bloodPressure?.label ?? null,
      testResults: form.testResults
        .filter((t) => t.testName.trim() || t.result.trim())
        .map((t) => ({ id: t.id, testName: t.testName.trim(), result: t.result.trim() })),
      createdAt: form.createdAt,
    }),
    [form, bmi, bmiCategory, bloodPressure]
  );

  return {
    form,
    touched,
    updateField,
    addTestRow,
    removeTestRow,
    updateTestRow,
    resetForm,
    loadRecord,
    bmi,
    bmiCategory,
    bloodPressure,
    errors,
    isFormValid,
    buildRecord,
  };
}
