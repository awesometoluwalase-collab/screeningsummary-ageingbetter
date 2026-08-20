/**
 * Patient record storage.
 *
 * PROTOTYPE NOTICE — READ BEFORE REUSING IN PRODUCTION:
 * This module persists patient records to the browser's localStorage. That
 * is convenient for a local demo but is NOT appropriate for real patient
 * data: localStorage is unencrypted, has no access control, is per-browser
 * (not synced across clinic devices), can be cleared by the user or the OS,
 * and offers no audit trail. A production build must replace the function
 * bodies below with authenticated calls to a proper backend (e.g. a
 * PostgreSQL/Supabase/Firebase-backed API over HTTPS, behind clinic staff
 * login and role-based access control, with audit logging of who viewed or
 * edited each record). Every call site in the UI goes through this module,
 * so that swap should not require touching any component.
 */

const STORAGE_KEY = "clinic_patient_records_v1";

/**
 * @typedef {Object} TestResult
 * @property {string} id
 * @property {string} testName
 * @property {string} result
 *
 * @typedef {Object} PatientRecord
 * @property {string} id
 * @property {string} patientName
 * @property {string} date
 * @property {string} phoneNumber
 * @property {number|null} heightCm
 * @property {number|null} weightKg
 * @property {number|null} bmi
 * @property {string|null} bmiCategory
 * @property {number|null} systolic
 * @property {number|null} diastolic
 * @property {string|null} bloodPressureStatus
 * @property {TestResult[]} testResults
 * @property {string} createdAt ISO timestamp
 * @property {string} updatedAt ISO timestamp
 */

/**
 * Generates a reasonably unique ID without extra dependencies.
 * Good enough for a client-only prototype; a backend would assign
 * its own IDs (UUID/serial) on insert.
 * @returns {string}
 */
export function generateId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `rec_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function readAllRecords() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    // Never surface raw storage errors (or patient data) to the console
    // in a way that could leak into production logs.
    console.warn("Unable to read patient records from local storage.");
    return [];
  }
}

function writeAllRecords(records) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    return true;
  } catch (err) {
    console.warn("Unable to save patient records to local storage.");
    return false;
  }
}

/**
 * Saves (creates or updates) a patient record.
 * @param {PatientRecord} record
 * @returns {{ success: boolean, record?: PatientRecord }}
 */
export function savePatientRecord(record) {
  const records = readAllRecords();
  const now = new Date().toISOString();

  const existingIndex = records.findIndex((r) => r.id === record.id);
  const nextRecord = {
    ...record,
    createdAt: record.createdAt || now,
    updatedAt: now,
  };

  if (existingIndex >= 0) {
    records[existingIndex] = nextRecord;
  } else {
    records.push(nextRecord);
  }

  const success = writeAllRecords(records);
  return { success, record: success ? nextRecord : undefined };
}

/**
 * Returns all saved patient records, most recent first.
 * @returns {PatientRecord[]}
 */
export function getPatientRecords() {
  return readAllRecords().sort(
    (a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt)
  );
}

/**
 * Deletes a patient record by ID.
 * @param {string} id
 * @returns {boolean}
 */
export function deletePatientRecord(id) {
  const records = readAllRecords().filter((r) => r.id !== id);
  return writeAllRecords(records);
}
