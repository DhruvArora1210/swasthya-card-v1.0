import { Patient, EmergencyAccessLog } from '../types';
import { AuthService } from './authService';

export interface EmergencyAccessResponse {
  success: boolean;
  error?: string;
  message?: string;
  data?: {
    emergencyRecordId: string;
    patientName: string;
    age: number;
    gender: string;
    bloodGroup: string;
    criticalAllergies: Array<{ allergen: string; severity: string; reaction: string }>;
    chronicConditions: Array<{ name: string; diagnosedYear: number; notes: string }>;
    criticalMedications: Array<{ name: string; dosage: string; frequency: string; criticalFor: string }>;
    emergencyContacts: Array<{ name: string; relation: string; phone: string; isPrimary: boolean }>;
    organDonorStatus: boolean;
    pacemakerOrImplant?: string;
    specialEmergencyInstructions?: string;
    lastUpdated: string;
    bannerText: string;
    auditConfirmation: string;
    accessTimestamp: string;
    auditLogId: string;
  };
}

export interface GeneratedTokenResponse {
  success: boolean;
  tokenId: string;
  rawToken: string;
  qrUrl: string;
  createdAt: string;
  expiresAt: string;
  message: string;
}

export interface PatientEmergencyProfileResponse {
  success: boolean;
  patient: any;
  profile: any;
  activeToken: {
    id: string;
    plainPrefix: string;
    createdAt: string;
    expiresAt: string;
    isRevoked: boolean;
  } | null;
}

async function safeParseJson(res: Response, endpoint: string): Promise<any> {
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    const text = await res.text();
    console.error(`Expected JSON response from ${endpoint} [HTTP ${res.status}], received:`, text.slice(0, 200));
    throw new Error(`API endpoint '${endpoint}' returned unexpected response (${res.status}).`);
  }
  return res.json();
}

// 1. Fetch persistent emergency profile (uses /api/patient/me/emergency-profile or falls back to ID)
export async function fetchPatientEmergencyProfile(patientId?: string): Promise<PatientEmergencyProfileResponse> {
  const url = patientId ? `/api/patient/${patientId}/emergency-profile` : `/api/patient/me/emergency-profile`;
  const res = await fetch(url, {
    headers: AuthService.getAuthHeaders(),
  });
  if (!res.ok) {
    throw new Error(`Failed to load emergency profile: ${res.statusText}`);
  }
  return safeParseJson(res, url);
}

// 2. Update persistent emergency profile
export async function updatePatientEmergencyProfile(
  patientId: string | undefined,
  updates: Record<string, any>
): Promise<{ success: boolean; profile: any }> {
  const url = patientId ? `/api/patient/${patientId}/emergency-profile` : `/api/patient/me/emergency-profile`;
  const res = await fetch(url, {
    method: 'PUT',
    headers: AuthService.getAuthHeaders(),
    body: JSON.stringify(updates),
  });
  if (!res.ok) {
    throw new Error(`Failed to update emergency profile: ${res.statusText}`);
  }
  return safeParseJson(res, url);
}

// 3. Generate a new cryptographically secure emergency QR token
export async function generateEmergencyToken(
  patientId?: string,
  expiryDays: number = 365
): Promise<GeneratedTokenResponse> {
  const url = patientId ? `/api/patient/${patientId}/emergency-token` : `/api/patient/me/emergency-token`;
  const res = await fetch(url, {
    method: 'POST',
    headers: AuthService.getAuthHeaders(),
    body: JSON.stringify({ expiryDays }),
  });
  if (!res.ok) {
    const err = await safeParseJson(res, url).catch(() => ({}));
    throw new Error(err.message || `Failed to generate emergency token: ${res.statusText}`);
  }
  return safeParseJson(res, url);
}

// 4. Revoke an emergency QR token
export async function revokeEmergencyToken(tokenId: string): Promise<{ success: boolean; message: string }> {
  const url = `/api/emergency-token/${tokenId}/revoke`;
  const res = await fetch(url, {
    method: 'POST',
    headers: AuthService.getAuthHeaders(),
  });
  if (!res.ok) {
    const err = await safeParseJson(res, url).catch(() => ({}));
    throw new Error(err.message || `Failed to revoke token: ${res.statusText}`);
  }
  return safeParseJson(res, url);
}

// 5. Break-glass resolution (Emergency access route - unauthenticated for paramedics)
export async function fetchEmergencyAccessData(
  token: string,
  meta?: { role?: string; facility?: string; reason?: string }
): Promise<EmergencyAccessResponse> {
  const params = new URLSearchParams();
  if (meta?.role) params.set('role', meta.role);
  if (meta?.facility) params.set('facility', meta.facility);
  if (meta?.reason) params.set('reason', meta.reason);

  const url = `/api/emergency/access/${encodeURIComponent(token)}${params.toString() ? `?${params.toString()}` : ''}`;
  const res = await fetch(url);
  const json = await safeParseJson(res, url);
  return {
    ...json,
    success: res.ok && json.success,
  };
}

// 6. Fetch patient audit access logs
export async function fetchPatientAuditLogs(patientId?: string): Promise<{ success: boolean; logs: EmergencyAccessLog[] }> {
  const url = patientId ? `/api/patient/${patientId}/audit-logs` : `/api/patient/me/audit-logs`;
  const res = await fetch(url, {
    headers: AuthService.getAuthHeaders(),
  });
  if (!res.ok) {
    throw new Error(`Failed to load audit logs: ${res.statusText}`);
  }
  return safeParseJson(res, url);
}
