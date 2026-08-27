# Swasthya Card — Citizen-Controlled Digital Health & Emergency Lifeline

> **Positioning Statement:**  
> Swasthya Card is an interoperable, citizen-controlled digital health identity and health-record layer built to complement India's Ayushman Bharat Digital Mission (ABDM) ecosystem.

---

## ⚠️ Government & Regulatory Readiness Disclaimer

* **ABDM Compatibility**: Designed around official National Health Authority (NHA) ABDM architectural principles, including ABHA identifier structures, electronic consent artifact specifications (HIU/HIP roles), and HL7 FHIR Release 4 (R4) clinical profiles (`nrces.in`).
* **Operational Status**: **V1 Private Sandbox / Simulation Ready**. The current environment operates with an ABDM Adapter simulation layer for development, hackathons, and private pilots. Official national network connectivity requires formal onboarding with the NHA Sandbox, production M1/M2/M3 certification, and hardware security module (HSM) signing keys.
* **Not Government Certified**: Swasthya Card is not an official government app and does not claim government certification or endorsement.

---

## 1. System Overview & Core Value Pillars

Swasthya Card addresses the fragmentation of patient health records across government and private healthcare facilities in India:

1. **Sovereign Patient Health Vault**: Citizens maintain granular control over their medical records (lab reports, prescriptions, discharge summaries, imaging) with biometric-grade encryption and one-tap consent revocation.
2. **Emergency Break-Glass Lifeline (Emergency QR)**: Cryptographically secured QR code enabling first responders and trauma units to access life-critical triage indicators (blood group, fatal drug allergies, chronic conditions, emergency contacts) in under 3 seconds without disclosing private diagnostic files.
3. **ABDM HL7® FHIR® R4 Interoperability**: Generates standardized FHIR Bundles conforming to National Resource Centre for EHR Standards (NRCES) profiles, featuring automatic SNOMED CT and LOINC clinical terminology mapping.
4. **Hospital & Provider Consent Gateway**: Facilitates structured consent requests, patient OTP/biometric approval, and Gemini AI clinical document analysis.
5. **Government Scheme Matcher & Jan Aushadhi Locator**: Rule-based matching engine for Ayushman Bharat (PM-JAY), Rashtriya Vayoshri Yojana (RVY), and generic medicine pricing with up to 89% cost reduction.
6. **Privacy-Preserving Public Health Research Layer**: Anonymized epidemiological telemetry supporting disease trend detection and resource allocation using k-anonymity, differential privacy, and irreversible de-identification.

---

## 2. Core Architecture

```
┌───────────────────────────────────────────────────────────────────┐
│                    Swasthya Card Web Client                       │
│       React 18 • TypeScript • Tailwind CSS • Lucide Icons        │
└───────────────────┬───────────────────────────┬───────────────────┘
                    │ REST / Secure Bearer Token│
                    ▼                           ▼
┌───────────────────────────────────────────────────────────────────┐
│                    Express Backend API Layer                      │
│                  Port 3000 (0.0.0.0 Binding)                      │
├──────────────────────┬──────────────────────┬─────────────────────┤
│  Security & Auth     │  Clinical Logic      │  ABDM Gateway       │
│  - Patient JWT/Token │  - FHIR Bundle Gen   │  - Consent Protocol │
│  - Provider RBAC     │  - SNOMED/LOINC Map  │  - HIU/HIP Handlers │
│  - Rate Limiter      │  - Gemini AI Engine  │  - Milestone Spec   │
│  - Path Traversal    │  - Research Anonymizer│  - Sandbox Adapter │
└──────────────────────┴──────────┬───────────┴─────────────────────┘
                                  │ File / Database Layer
                                  ▼
┌───────────────────────────────────────────────────────────────────┐
│                Persistent Data & Storage Engine                   │
│   - Local Storage / JSON Database (PostgreSQL / Cloud SQL ready)  │
│   - Encrypted Document Storage (Canonical Base-Path Protection)   │
└───────────────────────────────────────────────────────────────────┘
```

---

## 3. End-to-End User Workflows

### A. Citizen Onboarding & Health Management
1. **Authentication**: Register with mobile number and link or simulate an ABHA identifier (`14-digit ABHA ID` and `@abdm` health address).
2. **Record Aggregation**: View categorized records (Prescriptions, Lab Reports, Diagnostic Scans, Consultation Notes) with AI-powered plain-language explanations.
3. **Consent Control**: View pending hospital consent requests, grant time-bound access with specific data category filters (e.g., diagnostic-only vs. complete history), or instantly revoke active grants.
4. **FHIR Export**: Download HL7 FHIR R4 Bundle for personal interoperability and cross-hospital transfers.

### B. Emergency Break-Glass (Paramedic / First Responder)
1. **Scan**: Paramedic scans patient's physical or digital Swasthya QR code.
2. **Cryptographic Validation**: Server hashes token, checks revocation lists and expiry timestamps.
3. **Minimal Disclosure**: Returns strictly emergency-relevant data:
   * Patient Name, Age, Gender, Blood Group
   * Critical Drug Allergies (e.g., Penicillin Anaphylaxis)
   * Chronic Conditions & Critical Medications
   * Medical Implants (e.g., Pacemaker)
   * 1-Click Emergency Contact Dialers
4. **Zero Exposure**: Full diagnostic PDFs and confidential notes remain completely inaccessible.
5. **Immutable Audit**: An emergency break-glass audit record is immediately generated and logged.

### C. Hospital Provider Workflow
1. **Provider Login**: Doctor/Hospital signs in via Doctor ID or Facility License.
2. **Search Patient**: Look up patient by ABHA ID or mobile number.
3. **Initiate Consent Request**: Request specific record scopes and duration.
4. **Access Records**: Once granted, stream medical documents safely with full path-traversal protection.
5. **AI Extraction**: Run automated clinical extraction on lab reports to parse biomarkers, reference ranges, and diagnostic impressions.
6. **FHIR Bundle Inspection**: View and export structured HL7 FHIR R4 representation.

---

## 4. Security & Compliance Safeguards

| Threat Vector | Mitigation Strategy |
|---|---|
| **Unauthorized Data Access** | Scoped middleware (`requireAuth` for patients, `requireProviderAuth` for clinical staff). |
| **Insecure Direct Object References (IDOR)** | Strict patient-id matching (`req.patientId === targetPatientId`) and active consent validation on all provider record endpoints. |
| **Path Traversal Attacks** | Canonical path validation via `path.resolve` verifying target files remain strictly within the `UPLOADS_DIR` root. |
| **Emergency QR Abuse** | In-memory token hashing, expiration checks, instant patient revocation, and minimal-disclosure data serialization. |
| **Denial of Service & Brute Force** | Modular rate-limiting adapter (`RateLimitStore`) applying per-IP sliding window limits across Auth, Emergency, and AI endpoints. |
| **Privacy Leakage in Research** | Irreversible pseudonymization, date jittering (±15 days), age bucketing (5-year bands), and k-anonymity threshold enforcement ($k \ge 5$). |

---

## 5. Clinical Terminology & Standards

The FHIR engine maps clinical data using the official terminology standards:
* **Conditions**: SNOMED CT (System: `http://snomed.info/sct`)
* **Allergies & Substances**: SNOMED CT
* **Laboratory Observations & Vitals**: LOINC (System: `http://loinc.org`)
* **Medications**: SNOMED CT / Indian Pharmacopoeia standard codes
* **Unmapped Fallback**: Elements without verified sandbox mappings include the `https://nrces.in/ndhm/fhir/r4/StructureDefinition/pending-official-mapping` extension.

---

## 6. Running the Application

### Development
```bash
npm install
npm run dev
```
The application will be accessible on `http://localhost:3000`.

### Production Build
```bash
npm run build
npm start
```
Starts the bundled production server at `dist/server.cjs` listening on port `3000`.
