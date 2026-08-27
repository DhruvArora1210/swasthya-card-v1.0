# SWASTHYA CARD — GOOGLE CLOUD RUN PILOT DEPLOYMENT GUIDE

> **DEPLOYMENT CLASSIFICATION: PRIVATE PILOT / CONTROLLED TESTING ONLY**  
> **DISCLAIMER**: This deployment runbook is prepared exclusively for a controlled, sandboxed pilot evaluation. It does **NOT** claim government certification, National Health Authority (NHA) production clearance, or live ABDM production network participation. All ABDM integrations operate in **"ABDM-Ready / Sandbox Not Connected"** mode unless authenticated sandbox credentials and approved bridge endpoints are provisioned.

---

## 1. Google Cloud Run Architecture Overview

Swasthya Card is architected as a containerized Node.js TypeScript service (bundled into a single CommonJS executable `dist/server.cjs` via `esbuild` with Vite frontend static assets).

### Cloud Run Runtime Conformance:
- **Port Binding**: Listens on port `3000` bound to host `0.0.0.0` (matching container ingress).
- **Process Management**: Single-command startup (`node dist/server.cjs`).
- **HTTPS & TLS**: Cloud Run provides automated managed TLS 1.3 termination at the ingress load balancer.
- **Frontend & API Unification**: Express serves compiled static SPA assets with client-side HTML5 history routing (`* -> index.html`) and dedicated `/api/*` REST endpoints with isolated 404 handlers.
- **Diagnostics**: `/api/health` returns non-sensitive system status, uptime, storage mode, and persistence record counts.

---

## 2. Database Architecture & Storage Models

### Current Pilot Storage: Single-Instance Sovereign JSON
- **Location**: `./data/swasthya_db.json`
- **Classification**: **SINGLE-INSTANCE DEVELOPMENT/PILOT STORAGE**
- **Characteristics**: Atomic synchronous file writes with PBKDF2 password hashing, salt isolation, and tamper-evident audit ledger.
- **Warning**: Local JSON persistence is suitable for single-instance pilot containers with persistent disk volumes or local testing. For multi-instance auto-scaling on Cloud Run, migrate to PostgreSQL.

### Production Scalable Storage: Cloud SQL (PostgreSQL v15+)
- **Configuration Variables**:
  - `DB_STORAGE_TYPE="CLOUDSQL_POSTGRES"`
  - `DATABASE_URL="postgresql://user:password@/swasthya_db?host=/cloudsql/PROJECT_ID:REGION:INSTANCE_NAME"`
- **Migration Path**:
  - Provision a Cloud SQL PostgreSQL instance in the same GCP region.
  - Connect via Cloud Run Cloud SQL connection flag (`--add-cloudsql-instances`).
  - Use connection pooling (`pg` pool size $\le 20$ per container instance).

---

## 3. Medical Document & File Storage Security

### Pilot Storage: Local Uploads Isolation (`LOCAL_DISK`)
- **Directory**: `./data/uploads/`
- **Security Boundary**: The uploads directory is **strictly isolated and never mounted to Express static middleware**.
- **Access Control**: Medical files can only be accessed through audited and authenticated streaming endpoints:
  - Patient access: `GET /api/patient/me/medical-records/:id/document` (session verification + patient ID ownership check).
  - Clinician access: `GET /api/provider/patients/:patientId/records/:recordId/document` (provider role verification + active, non-expired ABDM consent verification).

### Scalable Cloud Storage: Google Cloud Storage (`GCS_BUCKET`)
- **Configuration Variables**:
  - `STORAGE_TYPE="GCS_BUCKET"`
  - `STORAGE_BUCKET_NAME="swasthya-pilot-medical-documents-private"`
- **Security Posture**:
  - Bucket must be configured with **Uniform Bucket-Level Access** and public access prevention enabled.
  - Documents are streamed via the backend or served via time-bounded signed URLs (TTL $\le 15$ minutes) generated only after session and consent verification.

---

## 4. Environment Variables & Secret Manager Mapping

All secrets must be injected via **Google Secret Manager** or Cloud Run environment variables. **Never commit secrets to source control.**

| Variable | Environment | Type | GCP Secret Manager Key | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `NODE_ENV` | Pilot / Prod | `string` | N/A (Env Var) | Set to `production`. |
| `PORT` | Cloud Run | `number` | N/A (Env Var) | Cloud Run default is `3000`. |
| `APP_URL` | Pilot / Prod | `string` | N/A (Env Var) | Full HTTPS domain (e.g., `https://swasthya-pilot.run.app`). |
| `ALLOWED_ORIGINS` | Pilot / Prod | `string` | N/A (Env Var) | Comma-separated CORS allowlist (e.g. `https://swasthya-pilot.run.app`). |
| `SESSION_SECRET` | Pilot / Prod | `string` | `swasthya-session-secret` | 64+ char random secret for session signature validation. |
| `HMAC_SECRET` | Pilot / Prod | `string` | `swasthya-hmac-secret` | Cryptographic HMAC secret for QR token verification. |
| `TOKEN_PEPPER` | Pilot / Prod | `string` | `swasthya-token-pepper` | Secret pepper for password & token hashing. |
| `GEMINI_API_KEY` | Optional | `string` | `swasthya-gemini-api-key` | Google AI Studio / Vertex AI key for plain-language medical summarization. |
| `DB_STORAGE_TYPE` | Pilot / Prod | `string` | N/A (Env Var) | `JSON_FILE` (Pilot default) or `CLOUDSQL_POSTGRES`. |
| `DATABASE_URL` | Conditional | `string` | `swasthya-database-url` | Cloud SQL PostgreSQL connection string. |
| `STORAGE_TYPE` | Pilot / Prod | `string` | N/A (Env Var) | `LOCAL_DISK` (Pilot default) or `GCS_BUCKET`. |
| `STORAGE_BUCKET_NAME`| Conditional | `string` | N/A (Env Var) | Private GCS bucket name for medical documents. |
| `ABDM_ENVIRONMENT` | Pilot | `string` | N/A (Env Var) | `DEVELOPMENT` or `SANDBOX`. |
| `ABDM_GATEWAY_URL` | Pilot | `string` | N/A (Env Var) | Default: `https://dev.abdm.gov.in/gateway`. |
| `ABDM_CLIENT_ID` | ABDM Sandbox | `string` | `swasthya-abdm-client-id` | Official NHA Sandbox Bridge Client ID. |
| `ABDM_CLIENT_SECRET` | ABDM Sandbox | `string` | `swasthya-abdm-client-secret`| Official NHA Sandbox Client Secret. |

---

## 5. Step-by-Step Google Cloud Run Deployment Runbook

### Step 5.1: Build Verification & Bundle Creation
```bash
# 1. Verify code formatting and TypeScript types
npm run lint

# 2. Build Vite frontend + bundle Node.js backend to dist/server.cjs
npm run build
```

### Step 5.2: Secret Manager Setup in Google Cloud
```bash
# Create secrets in Google Secret Manager
gcloud secrets create swasthya-session-secret --data-file=- <<< "$(openssl rand -hex 32)"
gcloud secrets create swasthya-hmac-secret --data-file=- <<< "$(openssl rand -hex 32)"
gcloud secrets create swasthya-token-pepper --data-file=- <<< "$(openssl rand -hex 16)"

# (Optional) Store Gemini API Key
gcloud secrets create swasthya-gemini-api-key --data-file=- <<< "YOUR_GEMINI_API_KEY"
```

### Step 5.3: Container Build & Cloud Run Deployment
```bash
# Set project and service parameters
export PROJECT_ID="YOUR_GCP_PROJECT_ID"
export REGION="asia-south1" # Mumbai region for India data residency
export SERVICE_NAME="swasthya-card-pilot"

# Deploy container directly to Cloud Run
gcloud run deploy ${SERVICE_NAME} \
  --source . \
  --region ${REGION} \
  --platform managed \
  --allow-unauthenticated \
  --port 3000 \
  --min-instances 1 \
  --max-instances 3 \
  --memory 1Gi \
  --cpu 1 \
  --set-env-vars NODE_ENV=production,DB_STORAGE_TYPE=JSON_FILE,STORAGE_TYPE=LOCAL_DISK,ABDM_ENVIRONMENT=DEVELOPMENT \
  --set-secrets SESSION_SECRET=swasthya-session-secret:latest,HMAC_SECRET=swasthya-hmac-secret:latest,TOKEN_PEPPER=swasthya-token-pepper:latest,GEMINI_API_KEY=swasthya-gemini-api-key:latest
```

### Step 5.4: Post-Deploy CORS & Domain Configuration
After deployment, retrieve your assigned Cloud Run HTTPS URL and update the CORS allowlist:
```bash
export APP_URL=$(gcloud run services describe ${SERVICE_NAME} --region ${REGION} --format 'value(status.url)')

gcloud run services update ${SERVICE_NAME} \
  --region ${REGION} \
  --update-env-vars APP_URL=${APP_URL},ALLOWED_ORIGINS=${APP_URL}
```

---

## 6. Operational Health Check & Safe Diagnostics

Cloud Run health probes and automated monitoring must target `/api/health`.

### Verification Command
```bash
curl -i https://YOUR-CLOUD-RUN-URL/api/health
```

### Expected Safe Response
```json
{
  "status": "healthy",
  "service": "Swasthya Card Production API",
  "version": "1.0.0",
  "environment": "production",
  "uptimeSeconds": 120,
  "timestamp": "2026-08-27T10:35:00.000Z",
  "database": {
    "status": "connected",
    "engine": "Sovereign Encrypted JSON Persistence Engine",
    "isPersistent": true,
    "counts": {
      "users": 8,
      "patients": 2,
      "providers": 5,
      "medicalRecords": 5,
      "consents": 4,
      "emergencyProfiles": 2,
      "emergencyTokens": 6,
      "accessLogs": 42,
      "researchConsents": 3,
      "researchObservations": 2800,
      "activeSessions": 14
    }
  },
  "aiEngine": {
    "configured": true,
    "mode": "LIVE_GEMINI"
  },
  "abdmGateway": {
    "environment": "DEVELOPMENT",
    "gatewayConfiguration": "NOT CONFIGURED",
    "activeDataMode": "DEVELOPMENT_INTERNAL_DATA"
  }
}
```

---

## 7. Rollback & Disaster Recovery Procedure

### Cloud Run Revision Rollback
If any defect occurs in a newly deployed revision:
```bash
# 1. List previous healthy revisions
gcloud run revisions list --service ${SERVICE_NAME} --region ${REGION}

# 2. Instantly route 100% traffic to previous known-good revision
gcloud run services update-traffic ${SERVICE_NAME} \
  --region ${REGION} \
  --to-revisions PREVIOUS_REVISION_NAME=100
```

### Database Point-in-Time Recovery
1. If using JSON storage, restore `./data/swasthya_db.json` from the latest backup snapshot.
2. If using Cloud SQL PostgreSQL, execute Point-in-Time Recovery (PITR) via Google Cloud Console or `gcloud sql instances restore-backup`.
3. Verify `/api/health` entity counts match expected baseline.

