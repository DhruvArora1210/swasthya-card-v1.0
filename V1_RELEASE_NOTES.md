# Swasthya Card — V1 Release Notes (Release Candidate)

**Release Version**: V1.0.0-RC  
**Target Milestone**: Private Pilot & National Digital Health Hackathon Demonstration  
**Deployment Date**: August 2026  
**Environment**: Standalone Hybrid Server (Express + Vite + React 18)

---

## 1. Executive Summary

Swasthya Card V1 is a hardened, production-grade release candidate designed to demonstrate a citizen-controlled health record and emergency lifeline layer aligned with India's Ayushman Bharat Digital Mission (ABDM). 

This release stabilizes all core patient, provider, emergency, and interoperability workflows while enforcing strict security boundaries and clear operational disclaimers.

---

## 2. Key Features Delivered in V1

### 🏥 Patient Experience & Consent Sovereign Vault
* **ABHA & Mobile Authentication**: Secure patient signup/login with session token authorization.
* **Encrypted Medical Records**: Categorized storage for prescriptions, laboratory diagnostic reports, consultation notes, and discharge summaries.
* **Granular Consent Management**: Live consent artifact lifecycle (Requested, Granted, Revoked, Expired) with category-level scoping.
* **AI Health Explainer**: Plain-language medical report interpreter powered by Google Gemini (educational orientation with disclaimers).
* **Bilingual Support**: English and Hindi language toggle across patient workflows.
* **Ayushman Scheme Matcher**: Instant eligibility checks for PM-JAY and Rashtriya Vayoshri Yojana based on demographic criteria.
* **Jan Aushadhi Price Engine**: Comparative cost calculator showing generic medication savings up to 89%.

### 🚨 Emergency Break-Glass & First Responder Triage
* **High-Speed Triage Screen**: Prioritized 3-second display of Blood Group, Life-Threatening Drug Allergies, Chronic Conditions, Critical Medications, Implants, and Emergency Contacts.
* **Minimal Disclosure Sandbox**: Diagnostic PDFs and sensitive consultation notes remain completely inaccessible during emergency scans.
* **Cryptographic Token Lifecycle**: Instant token revocation and expiration checks with persistent audit logging.

### 🩺 Hospital Provider & Clinical Portal
* **Provider Authentication & Role Management**: Doctor ID / Hospital License authorization.
* **Patient Search & Consent Initiation**: ABDM-compliant electronic consent request initiation.
* **Secure Document Viewer**: Direct medical document streaming with path traversal protection.
* **AI Document Extraction**: Automated biomarker and clinical summary extraction from uploaded diagnostic reports.

### 🌐 Interoperability & FHIR R4 Engine
* **NRCES-Compliant FHIR Bundles**: Automated generation of `Bundle` (type: `collection`) including `Patient`, `Condition`, `Observation`, `AllergyIntolerance`, `MedicationRequest`, and `DiagnosticReport` resources.
* **Standardized Terminology**: Integration of SNOMED CT and LOINC clinical code mappings with fallback extensions.
* **Dual Export**: Available for both authenticated patients and consent-authorized healthcare providers.

### 🔬 Privacy-Preserving Health Intelligence (Research Layer)
* **K-Anonymity & De-Identification Engine**: Irreversible hashing of patient identifiers, 5-year age aggregation, and randomized date jittering (±15 days).
* **Epidemiological Telemetry**: Visual tracking of seasonal infection hotspots, chronic disease prevalence, and public health trends.

---

## 3. Security Fixes & Hardening Completed

1. **Elimination of Legacy Routes**: Completely removed legacy unauthenticated hospital routes (`/api/hospital/patients/:patientId/records` and `/api/hospital/patients/:patientId/fhir/bundle`).
2. **Path Traversal Defenses**: Applied canonical path normalization via `path.resolve` verifying requested file paths strictly reside inside the authorized `UPLOADS_DIR`.
3. **IDOR Defenses**: Enforced patient ID matching and active provider consent verification across all document access endpoints.
4. **Modular Rate Limiting**: Encapsulated in-memory sliding window rate limiting behind a clean `RateLimitStore` adapter pattern, ready for Redis backend drop-in.
5. **Least-Privilege Token Generation**: QR code payloads transmit hashed opaque tokens rather than plain text patient identifiers.

---

## 4. Operational Boundaries & Known Limitations

* **ABDM Connectivity Mode**: Operates in **Sandbox Simulation Mode**. Full national health registry exchange requires official NHA Sandbox onboarding, M1/M2/M3 certification, and HSM signing infrastructure.
* **Persistence Engine**: V1 uses local persistent file-based storage with an atomic write queue. Transition to PostgreSQL / Cloud SQL is architected for V2 multi-region deployments.
* **Rate Limiting**: Single-instance in-memory store by default; production clustered environments require setting `store: new RedisRateLimitStore()`.

---

## 5. Verification Checklist

* [x] Core Patient Authentication & Vault Isolation
* [x] Provider Role-Based Access Control & Facility Scoping
* [x] Active Consent Verification on Clinical Data Retrieval
* [x] Emergency Break-Glass Minimal Disclosure & Audit Registration
* [x] HL7 FHIR R4 Bundle Generation with Terminology Mapping
* [x] Path Traversal & IDOR Defense Test Suite Passed
* [x] UI/UX Consistency across English and Hindi interfaces
* [x] Full Compilation & Linter Verification (`npm run build`, `npm run lint`)
