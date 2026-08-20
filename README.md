# Clinic Patient Summary

A clean, responsive intake tool for clinic staff: enter a patient's basic
details and vitals, get an instant BMI and blood pressure readout, record
free-text test results, generate a professional PDF summary, and hand it off
to the patient over WhatsApp.

Built as a prototype that a real clinic system can grow out of — the parts
that would need to change for production (storage, WhatsApp sending) are
isolated behind small modules so the UI won't need to be rewritten later.

## Quick start

Requires [Node.js](https://nodejs.org) 18 or later.

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually `http://localhost:5173`). It should
open automatically.

To build a static production bundle:

```bash
npm run build
npm run preview   # serves the built files locally to double-check them
```

## What it does

- **Patient information** — name, date, and an international WhatsApp
  number (e.g. `+2348012345678`), validated before sharing is allowed.
- **BMI** — enter height (cm) and weight (kg); BMI and its category
  (Underweight / Normal / Overweight / Obese) update instantly, with no
  "Calculate" button, and don't attempt a calculation until both fields hold
  valid positive numbers.
- **Blood pressure** — systolic/diastolic inputs combine into a `120 / 80
  mmHg` reading with an automatic Normal/Elevated indicator (icon + text,
  never color alone), plus a visible note that it's informational only.
- **Test results** — unlimited, free-text Test Name / Result rows you can
  add or remove on the fly.
- **Patient summary** — a single review card pulling everything together,
  with three actions: **Save Patient Record**, **Generate PDF**, and
  **Send via WhatsApp**.
- **PDF report** — a multi-page-safe, professionally laid out summary (via
  jsPDF) with a clinic branding placeholder, all vitals, the full test
  table, and a generated timestamp/footer. Filenames are sanitized, e.g.
  `John_Doe_2026-08-17_Health_Report.pdf`.
- **WhatsApp handoff** — see the important limitation below.

## The WhatsApp limitation (read this)

A web page **cannot** make a browser automatically attach a locally
generated file to a WhatsApp message — WhatsApp's public click-to-chat URL
(`https://wa.me/<number>?text=...`) only supports pre-filled *text*, not
attachments. There is no trick around this from client-side JavaScript
alone.

So "Send via WhatsApp" does the most honest, practical thing a browser can
do:

1. Shows a confirmation modal with the patient's name, number, and date, so
   staff can double check before any sharing happens.
2. Downloads the patient's PDF to the device.
3. Opens the patient's WhatsApp chat with a pre-filled message.
4. Tells the clinic user, in the UI, that they need to attach the
   just-downloaded PDF themselves before hitting send.

The app never claims the file was actually delivered — only what actually
happened (downloaded + chat opened). See `src/utils/whatsapp.js` for the
full explanation and the abstraction (`shareViaWhatsApp`, a WhatsApp
service module) that a real backend integration would replace.

### Making it fully automatic later

To remove the manual attach step, you need a server-side integration with
the official **WhatsApp Business Platform / Cloud API**:

1. Frontend sends the patient report data (or the generated PDF) to your
   own backend endpoint, e.g. `POST /api/whatsapp/send-report`.
2. Backend authenticates with Meta's Cloud API using a permanent access
   token stored **only** in server environment variables.
3. Backend uploads the PDF via the Cloud API's media endpoint, then sends
   it to the patient's number with a short message.
4. Backend returns `{ success, messageId }` (or an error) to the frontend.

Because every WhatsApp call in the UI already goes through
`src/utils/whatsapp.js`, this swap is a matter of changing that module's
implementation — no component changes required.

**Never put WhatsApp API tokens, app secrets, or permanent access tokens in
frontend code, `.env` files bundled into the client, or browser storage.**
They belong exclusively on a server you control.

## Project structure

```
clinic-app/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── src/
    ├── main.jsx                    # Entry point, wraps <App /> in ToastProvider
    ├── App.jsx                     # Page layout + orchestrates save/PDF/WhatsApp actions
    ├── index.css                   # Tailwind layers + shared component classes
    ├── hooks/
    │   └── usePatientForm.js       # Form state + derived BMI/BP/validation (useMemo)
    ├── components/
    │   ├── PatientInformation.jsx  # Name, date, WhatsApp number
    │   ├── BMISection.jsx          # Height/weight inputs + live BMI readout
    │   ├── BloodPressureSection.jsx# Systolic/diastolic + Normal/Elevated indicator
    │   ├── TestResults.jsx         # Dynamic add/remove test rows
    │   ├── PatientSummary.jsx      # Review card + the 3 action buttons
    │   ├── ShareConfirmationModal.jsx
    │   └── Toast.jsx               # Success/error notification system
    └── utils/
        ├── bmi.js                  # calculateBMI(), getBmiCategory()
        ├── bloodPressure.js        # classifyBloodPressure() — edit BP_RULES to extend
        ├── phone.js                # WhatsApp number cleaning/validation
        ├── validation.js           # Form + WhatsApp-share validation
        ├── storage.js              # localStorage CRUD (prototype only — see below)
        ├── pdfGenerator.js         # jsPDF report generation, pagination, filenames
        └── whatsapp.js             # WhatsAppService abstraction (browser now, Cloud API later)
```

Calculation and integration logic lives in `utils/`, not inside components,
specifically so it can be unit-tested or swapped independently of the UI.

## Data model

```ts
PatientRecord {
  id: string
  patientName: string
  date: string                 // YYYY-MM-DD
  phoneNumber: string          // international format, e.g. +2348012345678
  heightCm: number | null
  weightKg: number | null
  bmi: number | null
  bmiCategory: string | null   // "Underweight" | "Normal" | "Overweight" | "Obese"
  systolic: number | null
  diastolic: number | null
  bloodPressureStatus: string | null  // "Normal" | "Elevated"
  testResults: { id: string, testName: string, result: string }[]
  createdAt: string            // ISO timestamp
  updatedAt: string            // ISO timestamp
}
```

This shape is designed to map directly onto a real database table (e.g.
Postgres/Supabase/Firebase) with `testResults` as a related child table.

## Privacy & production notes

This is a **prototype**, and a few things are deliberately simple for now:

- **Storage is `localStorage`.** It's unencrypted, has no access control,
  doesn't sync across clinic devices, and can be cleared at any time. See
  the notice at the top of `src/utils/storage.js`. Before handling real
  patient data, replace it with an authenticated API backed by a real
  database, behind clinic staff login and role-based access control, with
  audit logging of who viewed or edited each record.
- **No patient data is logged to the console** or sent to any third-party
  analytics.
- **WhatsApp sharing always requires the confirmation modal** — nothing is
  shared automatically on page load, on save, or in the background.
- **Secrets never belong in the frontend.** Once a real WhatsApp Cloud API
  integration exists, its tokens must live only in server-side environment
  variables.
- Architecture leaves room for authentication, role-based access,
  encrypted transport (HTTPS everywhere in production), and patient consent
  workflows to be layered in without a rewrite — none of that is
  implemented in this prototype.

## Accessibility

- All inputs have associated `<label>` elements and `aria-describedby`
  error text.
- Status indicators (BMI category, blood pressure) always pair an icon with
  visible text — never color alone.
- Visible focus outlines on every interactive element (see `:focus-visible`
  in `index.css`).
- `prefers-reduced-motion` is respected for the app's few animations.
- Layout stacks to a single column on small screens and uses larger touch
  targets for buttons.

## Extending the blood pressure rules

`src/utils/bloodPressure.js` exports `BP_RULES`, an ordered rule table
(most severe first) each with a `test(systolic, diastolic)` predicate. To
move from the simple Normal/Elevated split to a full clinical ladder
(Elevated / Stage 1 / Stage 2 / Hypertensive Crisis), add entries there —
no other file needs to change.
