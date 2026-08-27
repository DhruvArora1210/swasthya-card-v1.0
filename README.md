````markdown
# Swasthya Card 🇮🇳
### Citizen-Controlled Digital Health & Emergency Lifeline

> **Swasthya Card is a citizen-controlled health access, emergency-response and interoperability layer designed to complement India's Ayushman Bharat Digital Mission (ABDM).**

Swasthya Card aims to make a citizen's essential health information **portable, consent-controlled and immediately useful during emergencies**, while providing an interoperability layer for healthcare providers and a privacy-preserving foundation for public-health intelligence.

---

## ⚠️ Government & Regulatory Disclaimer

**Swasthya Card V1 is a hackathon / private-pilot demonstration and operates in Development / Simulation mode.**

The project is **not an official Government of India application**, is **not NHA-certified**, and is **not currently connected to the live ABDM production network**.

ABHA identifiers, healthcare facilities, practitioners, health records and other government-related entities used in the demonstration may be synthetic or simulated.

The project is designed around publicly documented digital-health interoperability concepts and standards, including:

- Ayushman Bharat Digital Mission (ABDM)
- Ayushman Bharat Health Account (ABHA)
- HL7 FHIR R4
- National Resource Centre for EHR Standards (NRCeS) profiles
- Healthcare Facility Registry (HFR)
- Healthcare Professionals Registry (HPR)
- ABDM consent-management concepts

Official ABDM connectivity, certification, sandbox onboarding and production deployment require formal processes with the relevant authorities and are **not claimed by this V1 release**.

---

# 1. The Problem

India's healthcare ecosystem contains enormous amounts of medical information distributed across:

- Government hospitals
- Private hospitals
- Diagnostic laboratories
- Pharmacies
- Clinics
- Paper records
- PDFs and scanned reports
- Different digital health systems

During a medical emergency, however, the most important information may not be immediately available.

A first responder may need to know:

> **What is the patient's blood group?**  
> **Do they have a life-threatening drug allergy?**  
> **Do they have a critical chronic condition?**  
> **Are they taking an important medication?**  
> **Who should be contacted?**

At the same time, patients should not have to expose their entire medical history simply to provide this emergency information.

### Swasthya Card's core idea

**Give citizens control over their health information while making the minimum critical information available when it matters most.**

---

# 2. What is Swasthya Card?

Swasthya Card is envisioned as a **citizen-facing health access layer** that can complement the ABDM ecosystem.

It is **not intended to replace ABHA or ABDM**.

The conceptual relationship is:

```text
                 GOVERNMENT DIGITAL HEALTH ECOSYSTEM

                         ABDM / NHA
                              │
                              │
                    ┌─────────▼─────────┐
                    │       ABHA        │
                    │   Health Identity  │
                    └─────────┬─────────┘
                              │
                              │
                    ┌─────────▼─────────┐
                    │  Swasthya Card    │
                    │ Citizen Access &  │
                    │ Emergency Layer   │
                    └─────────┬─────────┘
                              │
              ┌───────────────┼────────────────┐
              │               │                │
              ▼               ▼                ▼
        Citizen Health   Emergency QR     Provider Access
            Vault           Lifeline        & Consent
              │               │                │
              └───────────────┼────────────────┘
                              │
                              ▼
                     Privacy-Preserving
                    Health Intelligence
````

---

# 3. Core V1 Features

## 3.1 Citizen Health Vault

A unified citizen-facing dashboard for managing health information.

Supported V1 concepts include:

* Medical records
* Prescriptions
* Laboratory reports
* Diagnostic reports
* Consultation notes
* Discharge summaries
* Health observations
* Emergency health information
* Consent management
* Health-record export

The system separates internal application identifiers from simulated ABHA identifiers.

---

# 3.2 Emergency Break-Glass QR 🚑

The emergency QR is the central feature of Swasthya Card.

A patient can generate an emergency QR containing an **ephemeral high-entropy token** rather than embedding medical information directly inside the QR.

```text
Patient
   │
   │ Generates emergency token
   ▼
┌──────────────────────┐
│  Emergency QR        │
│  Random Token        │
└──────────┬───────────┘
           │
           │ Scan
           ▼
┌──────────────────────┐
│ First Responder      │
│ Emergency Interface  │
└──────────┬───────────┘
           │
           │ Token verification
           ▼
┌──────────────────────┐
│ Minimal Triage Data  │
├──────────────────────┤
│ Blood Group          │
│ Critical Allergies   │
│ Critical Conditions  │
│ Critical Medications │
│ Implants             │
│ Emergency Contact    │
└──────────────────────┘
```

### Minimum-disclosure principle

The emergency endpoint does **not** expose:

* Full medical history
* Medical PDFs
* Doctor notes
* Financial information
* ABHA number
* Phone number
* Full address

The emergency profile is intentionally limited to information relevant to immediate triage.

### Security

V1 implements:

* High-entropy emergency tokens
* SHA-256 token hashing
* Token expiry
* Patient-side token revocation
* Rate limiting
* Emergency access auditing
* Minimal data serialization

---

# 4. Patient-Controlled Consent

Patients control provider access to their records.

A provider can request access to specific categories of information for a defined purpose and duration.

Example:

```text
Hospital
   │
   │ Consent Request
   ▼
Patient
   │
   ├── Purpose
   ├── Duration
   ├── Record Categories
   │
   ▼
Approve / Reject
   │
   ▼
Authorized Provider Access
```

Supported V1 consent states include:

* Pending
* Granted
* Revoked
* Expired

Access is enforced server-side.

Revoking consent prevents subsequent authorized-record access through the protected provider workflow.

---

# 5. Healthcare Provider Portal

The provider interface demonstrates a controlled clinical workflow.

Providers can:

* Authenticate
* Access authorized patients
* Request consent
* View consent status
* Access records after authorization
* Upload clinical records
* Generate FHIR R4 bundles
* View structured clinical information
* Participate in emergency access workflows

V1 uses simulated provider and facility identities.

Future production deployment would require appropriate HPR/HFR onboarding and official ABDM integration.

---

# 6. FHIR R4 Interoperability

Swasthya Card generates HL7 FHIR Release 4 resources for interoperability.

The V1 implementation includes resources such as:

```text
Bundle
 ├── Patient
 ├── Condition
 ├── AllergyIntolerance
 ├── MedicationStatement
 ├── DiagnosticReport
 └── Observation
```

Clinical terminology mapping includes:

* **SNOMED CT** for applicable clinical concepts
* **LOINC** for applicable laboratory observations and measurements

Where an official mapping has not been verified, V1 avoids fabricating an official code and marks the element as requiring official mapping verification.

### Important

FHIR generation in V1 is classified as:

> **FHIR R4 — Development / ABDM Simulation**

It has **not** been represented as an official NHA certification or NRCeS conformance approval.

---

# 7. Government Scheme Eligibility Engine

Swasthya Card includes a deterministic government-scheme matching engine.

The system can demonstrate eligibility logic for selected schemes using structured inputs such as:

* Age
* Income category
* Ration-card category
* Disability-related criteria
* Other configured eligibility parameters

### No AI decision-making

Government scheme eligibility is intentionally handled through a **deterministic rule engine**, not generative AI.

This makes the reasoning:

```text
Input
  ↓
Eligibility Rules
  ↓
Matched Criteria
  ↓
Eligibility Result
  ↓
Audit Explanation
```

Results are informational and require verification through the official government scheme authority.

---

# 8. Health Alerts

The V1 application provides a health-alert interface for demonstrating location-relevant public-health information.

Example categories include:

* Dengue
* Air-quality alerts
* Heatwave advisories
* Preventive-health recommendations

The alert system is designed to connect health information with actionable citizen guidance.

Production public-health deployment would require authoritative government data sources.

---

# 9. Medicine & Jan Aushadhi Discovery

Swasthya Card includes a medicine discovery interface designed to help citizens understand:

* Generic alternatives
* Indicative medicine pricing
* Potential savings
* Jan Aushadhi availability

The V1 implementation is a demonstration feature.

Production pricing and availability should be connected to authoritative government / pharmaceutical data sources before being used for real-world decision-making.

---

# 10. Privacy-Preserving Health Intelligence

Swasthya Card includes a research and population-health analytics layer.

The V1 architecture uses:

* Direct identifier removal
* Pseudonymization
* Coarse geographic generalization
* Age-band generalization
* Cohort suppression
* Patient research-consent controls

### K-anonymity

The V1 demonstration uses a minimum cohort threshold of:

```text
k = 10
```

Queries producing cohorts below the threshold are suppressed.

Example:

```text
100 observations
      │
      ▼
Aggregated research data
      │
      ▼
State / age-band / condition
      │
      ▼
Cohort size >= 10?
      │
   ┌──┴──┐
  YES    NO
   │      │
   ▼      ▼
 Show   Suppress
```

### Important technical distinction

V1 should **not** be interpreted as implementing formal mathematical differential privacy.

The privacy layer currently relies on:

> **De-identification + pseudonymization + generalization + k-anonymity-based cohort suppression.**

Formal differential privacy mechanisms may be evaluated in future versions.

---

# 11. AI Safety

Swasthya Card can use server-side Gemini processing for plain-language medical-document summarization.

AI is designed as an **informational assistance layer**, not as a diagnostic authority.

The system emphasizes:

* Educational explanations
* Structured clinical extraction
* Patient-friendly language
* Doctor discussion points
* Explicit medical disclaimers

AI-generated information must not replace assessment by a qualified healthcare professional.

The Gemini API key is kept server-side and is never intended to be exposed to the browser.

A deterministic fallback mechanism is available when the AI service is unavailable.

---

# 12. Security Architecture

V1 includes multiple security controls.

| Security Area       | V1 Protection                            |
| ------------------- | ---------------------------------------- |
| Authentication      | Server-managed session authentication    |
| Password protection | PBKDF2-SHA512 + individual salts         |
| Authorization       | Role-based access controls               |
| Patient isolation   | Server-side patient ownership validation |
| Provider access     | Provider authentication + active consent |
| IDOR protection     | Server-authoritative resource scoping    |
| File security       | Canonical path validation                |
| Emergency QR        | High-entropy token + SHA-256 hash        |
| Emergency abuse     | Rate limiting                            |
| Auditability        | Append-only access logging               |
| API security        | CORS allowlist + security headers        |
| AI security         | Server-side API key handling             |
| Error handling      | Sanitized production responses           |

---

# 13. Data Protection Principles

Swasthya Card follows a privacy-first architectural approach.

Core principles include:

### Data minimization

Only the information required for a specific workflow should be disclosed.

### Purpose limitation

Provider access is linked to a declared purpose and consent scope.

### Citizen control

Patients can grant or revoke access.

### Least privilege

Providers receive only authorized information.

### Auditability

Sensitive access events are recorded.

### Separation of identity

Internal application identifiers are separated from simulated national health identifiers.

### Emergency minimum disclosure

Emergency access exposes only critical triage information.

---

# 14. Architecture

```text
┌──────────────────────────────────────────────────────────────┐
│                    SWASTHYA CARD CLIENT                     │
│              React 18 • TypeScript • Vite                  │
└───────────────────────────┬──────────────────────────────────┘
                            │
                            │ Secure REST API
                            ▼
┌──────────────────────────────────────────────────────────────┐
│                    EXPRESS BACKEND                           │
├─────────────────────┬───────────────────┬────────────────────┤
│ Authentication      │ Clinical Services │ ABDM Adapter       │
│ & Authorization     │ FHIR R4           │ Consent Workflow   │
│                     │ Terminology       │ HIP / HIU Logic    │
│ RBAC                │ Emergency QR      │ Sandbox Interface  │
│ Rate Limiting       │ Research Privacy  │                    │
└─────────────────────┴─────────┬─────────┴────────────────────┘
                                │
                                ▼
┌──────────────────────────────────────────────────────────────┐
│                  DATA & DOCUMENT LAYER                      │
│                                                              │
│ Development: JSON persistence + isolated file storage       │
│ Production:  PostgreSQL + Cloud Object Storage               │
└──────────────────────────────────────────────────────────────┘
```

---

# 15. Technology Stack

### Frontend

* React 18
* TypeScript
* Vite
* Responsive web UI
* Accessible mobile-first interface

### Backend

* Node.js
* Express
* TypeScript
* REST APIs

### Data

* JSON persistence for V1 demonstration
* PostgreSQL / Cloud SQL architecture planned for production scale
* Isolated document storage

### Interoperability

* HL7 FHIR R4
* SNOMED CT
* LOINC
* ABDM-aligned adapter architecture

### Security

* PBKDF2-SHA512
* SHA-256
* Cryptographically secure random tokens
* Role-based authorization
* Rate limiting
* Security headers
* Canonical filesystem validation

### AI

* Google Gemini API
* Server-side processing
* Deterministic fallback extraction

---

# 16. V1 Storage Architecture

V1 uses a local JSON persistence engine:

```text
./data/swasthya_db.json
```

This is suitable for:

* Hackathon demonstrations
* Controlled testing
* Single-instance pilots
* Development

It is **not intended for horizontally scaled production deployment**.

Medical documents are isolated from public static serving and accessed through authenticated backend routes.

---

# 17. Production Scaling Path

For production-scale deployment, the architecture is designed to migrate to:

```text
Cloud Run
   │
   ├── PostgreSQL / Cloud SQL
   │
   ├── Cloud Object Storage
   │
   ├── Distributed session store
   │
   ├── Distributed rate limiter
   │
   ├── Cloud Secret Manager
   │
   └── Cloud KMS / HSM
```

The production architecture must eliminate reliance on container-local state before enabling horizontal autoscaling.

---

# 18. Cloud Run Readiness

The V1 application is designed to run on Google Cloud Run.

Current characteristics:

* Binds to `0.0.0.0`
* Supports the Cloud Run `PORT` environment variable
* Production server bundle generated through the build pipeline
* HTTPS termination can be handled by Cloud Run
* Environment variables can be supplied through deployment configuration
* Secrets can be moved to Google Secret Manager

### Current status

> **Cloud Run compatible — V1 controlled deployment**

This does not imply production medical-data certification or government approval.

---

# 19. ABDM Integration Status

### Current status

```text
ABDM-READY
     │
     └── SANDBOX NOT CONNECTED
```

V1 contains an ABDM-oriented adapter architecture for concepts including:

* ABHA identity handling
* Consent artifacts
* HIP workflows
* HIU workflows
* FHIR R4 exchange
* Webhook handling
* Gateway session handling

However:

**No live NHA credentials are included in this repository.**

Official integration requires external onboarding and validation.

---

# 20. What V1 Does NOT Claim

Swasthya Card V1 does **not** claim:

* Government of India ownership
* Ministry of Health endorsement
* NHA certification
* UIDAI certification
* Live ABDM production connectivity
* Official ABHA issuance
* Official HFR/HPR verification
* Official clinical certification
* Production medical-data hosting approval
* NRCeS conformance certification
* CERT-In VAPT certification

These are future integration and validation requirements.

---

# 21. Future Government-Scale Roadmap

The long-term objective is to evolve Swasthya Card from a prototype into a **government-compatible national health-access layer**.

### Phase 1 — V1

**Hackathon / Private Pilot**

* Emergency QR
* Patient health vault
* Consent
* Provider portal
* FHIR
* Health intelligence
* Scheme discovery
* Medicine discovery
* Security hardening

**Status: Complete**

---

### Phase 2 — ABDM Sandbox

* Official NHA onboarding
* Sandbox credentials
* Official ABDM authentication
* ABHA verification
* HFR integration
* HPR integration
* Consent gateway integration
* HIP/HIU testing
* FHIR validation

**Status: Planned**

---

### Phase 3 — Security & Compliance

* Formal threat modelling
* Independent VAPT
* CERT-In empanelled security assessment
* DPDP compliance implementation
* Privacy impact assessment
* Cloud KMS/HSM
* Production audit logging
* Disaster recovery
* High-availability architecture

**Status: Planned**

---

### Phase 4 — Controlled Healthcare Pilot

Potential stakeholders could include:

* Government hospitals
* State health departments
* Emergency services
* Private hospital networks
* Diagnostic laboratories
* Public-health institutions

The objective would be to validate the system using real operational workflows under appropriate legal, clinical and security controls.

**Status: Future**

---

### Phase 5 — National-Scale Vision 🇮🇳

The long-term vision is to explore whether Swasthya Card can become a widely deployable **citizen health-access layer interoperating with India's existing digital-health infrastructure**.

The intended philosophy is:

```text
One Citizen
     │
     ▼
One Trusted Health Access Layer
     │
     ├── Emergency
     ├── Consent
     ├── Health Records
     ├── Healthcare Providers
     ├── Government Schemes
     ├── Public Health
     └── Interoperability
```

This vision is subject to government policy, regulatory approval, technical validation and stakeholder adoption.

---

# 22. Running Locally

## Requirements

* Node.js
* npm

## Install

```bash
npm install
```

## Development

```bash
npm run dev
```

The application runs locally on:

```text
http://localhost:3000
```

---

# 23. Production Build

```bash
npm run build
```

Then:

```bash
npm start
```

The production server is generated as:

```text
dist/server.cjs
```

---

# 24. Environment Configuration

Copy:

```text
.env.example
```

to:

```text
.env
```

and configure the required variables.

**Never commit production secrets.**

Examples of sensitive values include:

```text
SESSION_SECRET
GEMINI_API_KEY
ABDM_CLIENT_SECRET
ABDM_PRIVATE_KEY
DATABASE_URL
```

---

# 25. Repository Security

The repository intentionally excludes:

```text
.env
.env.local
.env.production
node_modules/
dist/
coverage/
*.log
```

Only `.env.example` should be committed as the configuration template.

No production credentials, private keys or live government credentials should be stored in source control.

---

# 26. V1 Verification

The V1 release has undergone application-level verification covering:

* TypeScript compilation
* Production build
* Authentication
* Authorization
* Patient isolation
* Provider consent enforcement
* Emergency QR access
* Emergency minimal disclosure
* File path traversal protection
* Rate limiting
* FHIR generation
* Research cohort suppression
* Audit logging
* Production error masking
* Cloud Run compatibility

### Release status

> **V1 — RELEASE CANDIDATE / HACKATHON & CONTROLLED PILOT**

---

# 27. Important Clinical Disclaimer

Swasthya Card is a software prototype.

AI-generated explanations, health summaries and informational content are **not medical diagnoses or treatment instructions**.

Clinical decisions must be made by qualified healthcare professionals.

Emergency information should not be considered a substitute for professional emergency medical services.

---

# 28. Project Philosophy

Swasthya Card is built around five principles:

### 🇮🇳 Citizen-first

Health infrastructure should ultimately serve the citizen.

### 🔐 Privacy-first

A patient's health information should not become universally accessible merely because it is digital.

### 🚑 Emergency-first

Critical information should be available when seconds matter.

### 🔗 Interoperability-first

Healthcare systems should exchange information through open standards rather than isolated databases.

### 🏛️ Government-compatible

The goal is not to replace India's existing digital-health infrastructure, but to build technology that can potentially integrate with it through official channels.

---

# 29. Current Status

| Area                             | Status                       |
| -------------------------------- | ---------------------------- |
| Patient Health Vault             | ✅ Implemented                |
| Emergency QR                     | ✅ Implemented                |
| Consent Management               | ✅ Implemented                |
| Provider Portal                  | ✅ Implemented                |
| FHIR R4 Export                   | ✅ Implemented                |
| SNOMED CT / LOINC Mapping        | ✅ Implemented where verified |
| Scheme Engine                    | ✅ Implemented                |
| Health Alerts                    | ✅ Implemented                |
| Medicine Discovery               | ✅ Implemented                |
| Privacy Analytics                | ✅ Implemented                |
| Security Hardening               | ✅ Implemented                |
| Cloud Run Compatibility          | ✅ Verified                   |
| ABDM Architecture Adapter        | ✅ Implemented                |
| Official ABDM Sandbox            | ⏳ Not Connected              |
| Official NHA Certification       | ⏳ Not Obtained               |
| Production Government Deployment | ⏳ Future                     |

---

# 30. Vision

> **ABHA can establish health identity.
> ABDM can enable health interoperability.
> Swasthya Card aims to make that infrastructure meaningful to the citizen at the moment they actually need it.**

From routine healthcare to emergency response, the goal is simple:

### **Your health. Your consent. Your emergency lifeline.**

---

## License

This project is currently intended for demonstration, research, hackathon and controlled pilot purposes.

See the repository license for applicable usage terms.

---

## Disclaimer

Swasthya Card is an independent project.

**ABDM, ABHA, National Health Authority (NHA), Ministry of Health & Family Welfare, Government of India, UIDAI, HFR, HPR and other government systems referenced in this repository are mentioned for interoperability/contextual purposes only.**

This repository does not represent an official Government of India product, endorsement, certification or partnership unless explicitly stated through an official government communication.

```
```
