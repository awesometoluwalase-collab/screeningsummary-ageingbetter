import React from "react";
import { ClipboardList, Plus, Trash2 } from "lucide-react";

/**
 * Free-text test name / result rows. Supports any number of rows so the
 * clinic isn't limited to a predefined list of tests.
 */
export default function TestResults({ testResults, onAdd, onRemove, onUpdate }) {
  return (
    <section className="section-card" aria-labelledby="tests-heading">
      <h2 id="tests-heading" className="section-heading">
        <ClipboardList size={20} className="text-teal-500" aria-hidden="true" />
        Test Results
      </h2>

      <div className="space-y-3">
        {testResults.map((row, index) => (
          <div
            key={row.id}
            className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3 items-end animate-fade-in"
          >
            <div>
              <label htmlFor={`testName-${row.id}`} className="field-label">
                Test Name {index === 0 && <span className="text-ink-300 font-normal">(optional)</span>}
              </label>
              <input
                id={`testName-${row.id}`}
                type="text"
                value={row.testName}
                onChange={(e) => onUpdate(row.id, "testName", e.target.value)}
                placeholder="e.g. Blood Glucose"
                className="field-input"
              />
            </div>
            <div>
              <label htmlFor={`testResult-${row.id}`} className="field-label">
                Result
              </label>
              <input
                id={`testResult-${row.id}`}
                type="text"
                value={row.result}
                onChange={(e) => onUpdate(row.id, "result", e.target.value)}
                placeholder="e.g. 95 mg/dL"
                className="field-input"
              />
            </div>
            <button
              type="button"
              onClick={() => onRemove(row.id)}
              disabled={testResults.length === 1}
              className="btn-ghost h-[46px] w-full sm:w-auto"
              aria-label={`Remove test row ${index + 1}`}
              title={testResults.length === 1 ? "At least one row is kept" : "Remove this row"}
            >
              <Trash2 size={18} aria-hidden="true" />
              <span className="sm:hidden">Remove row</span>
            </button>
          </div>
        ))}
      </div>

      <button type="button" onClick={onAdd} className="btn-outline mt-5">
        <Plus size={18} aria-hidden="true" />
        Add More
      </button>
    </section>
  );
}
