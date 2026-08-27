import {
  Patient,
  UserAccount,
  MedicalRecord,
  ConsentRecord,
  ProviderProfile,
  ProviderUserAccount,
  PatientSearchResult,
  NotificationItem,
} from '../types';

const TOKEN_STORAGE_KEY = 'swasthya_auth_token';
const PROVIDER_TOKEN_STORAGE_KEY = 'swasthya_provider_token';

export interface PatientRegistrationPayload {
  fullName: string;
  dateOfBirth: string;
  phone: string;
  email?: string;
  password: string;
  gender?: 'Male' | 'Female' | 'Other';
  bloodGroup?: string;
  address?: {
    line?: string;
    district?: string;
    state?: string;
    pinCode?: string;
  };
}

export class AuthService {
  public static getToken(): string | null {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  }

  public static setToken(token: string): void {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  }

  public static clearToken(): void {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }

  public static getProviderToken(): string | null {
    return localStorage.getItem(PROVIDER_TOKEN_STORAGE_KEY);
  }

  public static setProviderToken(token: string): void {
    localStorage.setItem(PROVIDER_TOKEN_STORAGE_KEY, token);
  }

  public static clearProviderToken(): void {
    localStorage.removeItem(PROVIDER_TOKEN_STORAGE_KEY);
  }

  public static getAuthHeaders(): Record<string, string> {
    const token = this.getToken();
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }

  public static getProviderAuthHeaders(): Record<string, string> {
    const token = this.getProviderToken();
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }

  public static async parseResponse(res: Response, endpoint: string): Promise<any> {
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      const text = await res.text();
      console.error(`Expected JSON response from ${endpoint} [HTTP ${res.status}], received:`, text.slice(0, 200));
      throw new Error(`API endpoint '${endpoint}' returned unexpected format (${res.status} ${res.statusText}).`);
    }
    return res.json();
  }

  // ==========================================================================
  // PATIENT AUTHENTICATION & PROFILE
  // ==========================================================================

  // 1. Patient Login
  public static async login(
    identifier: string,
    password: string
  ): Promise<{ success: boolean; token: string; patient: Patient; user: UserAccount }> {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password }),
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.message || 'Login failed. Please check your credentials.');
    }

    this.setToken(data.sessionToken);
    return {
      success: true,
      token: data.sessionToken,
      patient: data.patient,
      user: data.user,
    };
  }

  // 2. Patient Registration
  public static async register(
    payload: PatientRegistrationPayload
  ): Promise<{ success: boolean; token: string; patient: Patient; user: UserAccount }> {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.message || 'Registration failed.');
    }

    this.setToken(data.sessionToken);
    return {
      success: true,
      token: data.sessionToken,
      patient: data.patient,
      user: data.user,
    };
  }

  // 3. Get Current Authenticated Session Profile
  public static async getMe(): Promise<{ user: UserAccount; patient: Patient } | null> {
    const token = this.getToken();
    if (!token) return null;

    try {
      const res = await fetch('/api/auth/me', {
        headers: this.getAuthHeaders(),
      });

      if (!res.ok) {
        if (res.status === 401) {
          this.clearToken();
        }
        return null;
      }

      const data = await res.json();
      if (data.success && data.patient && data.user) {
        return {
          user: data.user,
          patient: data.patient,
        };
      }
      return null;
    } catch {
      return null;
    }
  }

  // 4. Logout
  public static async logout(): Promise<void> {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: this.getAuthHeaders(),
      });
    } catch (e) {
      console.warn('Logout notification to server failed:', e);
    } finally {
      this.clearToken();
    }
  }

  // ==========================================================================
  // HEALTHCARE PROVIDER / DOCTOR AUTHENTICATION & WORKFLOW
  // ==========================================================================

  // 1. Provider Login
  public static async providerLogin(
    identifier: string,
    password: string
  ): Promise<{ success: boolean; token: string; provider: ProviderProfile; user: ProviderUserAccount }> {
    const res = await fetch('/api/provider/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password }),
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.message || 'Provider authentication failed.');
    }

    this.setProviderToken(data.sessionToken);
    return {
      success: true,
      token: data.sessionToken,
      provider: data.provider,
      user: data.user,
    };
  }

  // 2. Get Current Authenticated Provider Profile
  public static async getProviderMe(): Promise<{ user: ProviderUserAccount; provider: ProviderProfile } | null> {
    const token = this.getProviderToken();
    if (!token) return null;

    try {
      const res = await fetch('/api/provider/auth/me', {
        headers: this.getProviderAuthHeaders(),
      });

      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          this.clearProviderToken();
        }
        return null;
      }

      const data = await res.json();
      if (data.success && data.provider && data.user) {
        return {
          user: data.user,
          provider: data.provider,
        };
      }
      return null;
    } catch {
      return null;
    }
  }

  // 3. Provider Logout
  public static async providerLogout(): Promise<void> {
    try {
      await fetch('/api/provider/auth/logout', {
        method: 'POST',
        headers: this.getProviderAuthHeaders(),
      });
    } catch (e) {
      console.warn('Provider logout notification to server failed:', e);
    } finally {
      this.clearProviderToken();
    }
  }

  // 4. Provider Directory (Pre-registered facilities & clinicians)
  public static async getProviderDirectory(): Promise<ProviderProfile[]> {
    const res = await fetch('/api/provider/directory');
    if (!res.ok) return [];
    const data = await res.json();
    return data.providers || [];
  }

  // 5. Provider Minimal-Disclosure Patient Search
  public static async searchPatientsAsProvider(query: string): Promise<PatientSearchResult[]> {
    const searchParam = encodeURIComponent(query);
    const url = `/api/provider/patients?q=${searchParam}`;
    const res = await fetch(url, {
      headers: this.getProviderAuthHeaders(),
    });
    const data = await this.parseResponse(res, url);
    if (!res.ok || !data.success) {
      throw new Error(data.message || 'Failed to search ABDM patient registry.');
    }
    return data.patients || [];
  }

  // 6. Provider Raises ABDM Consent Request
  public static async createProviderConsentRequest(payload: {
    patientId: string;
    purpose: string;
    recordsShared: string[];
    durationHours?: number;
    durationOption?: string;
  }): Promise<ConsentRecord> {
    const url = '/api/provider/consent-requests';
    const res = await fetch(url, {
      method: 'POST',
      headers: this.getProviderAuthHeaders(),
      body: JSON.stringify(payload),
    });
    const data = await this.parseResponse(res, url);
    if (!res.ok || !data.success) {
      throw new Error(data.message || 'Failed to generate consent request.');
    }
    return data.consent;
  }

  // 7. Provider Queries Hospital Consent Requests
  public static async getProviderConsents(patientId?: string): Promise<ConsentRecord[]> {
    const query = patientId ? `?patientId=${encodeURIComponent(patientId)}` : '';
    const url = `/api/provider/consents${query}`;
    const res = await fetch(url, {
      headers: this.getProviderAuthHeaders(),
    });
    const data = await this.parseResponse(res, url);
    if (!res.ok || !data.success) {
      throw new Error(data.message || 'Failed to retrieve hospital consent requests.');
    }
    return data.consents || [];
  }

  // 8. Provider Views Authorized Patient Records (Strictly Gated by Active Consent)
  public static async getProviderPatientRecords(
    patientId: string,
    category: string = 'all'
  ): Promise<{ consent: ConsentRecord; records: MedicalRecord[]; patient: any }> {
    const query = `?category=${encodeURIComponent(category)}`;
    const url = `/api/provider/patients/${patientId}/records${query}`;
    const res = await fetch(url, {
      headers: this.getProviderAuthHeaders(),
    });
    const data = await this.parseResponse(res, url);
    if (!res.ok || !data.success) {
      throw new Error(data.message || 'Access Denied: Active ABDM consent required to view patient records.');
    }
    return {
      consent: data.consent,
      records: data.records || [],
      patient: data.patient,
    };
  }

  // 9. Provider Creates & Uploads Verified Medical Record
  public static async createProviderRecord(patientId: string, formData: FormData): Promise<MedicalRecord> {
    const token = this.getProviderToken();
    const url = `/api/provider/patients/${patientId}/records`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    });
    const data = await this.parseResponse(res, url);
    if (!res.ok || !data.success) {
      throw new Error(data.message || 'Failed to create verified medical record.');
    }
    return data.record;
  }

  // 10. Provider Retrieves FHIR R4 Bundle (Active Consent Gated)
  public static async getProviderPatientFhirBundle(patientId: string): Promise<any> {
    const url = `/api/provider/patients/${patientId}/fhir/bundle`;
    const res = await fetch(url, {
      headers: this.getProviderAuthHeaders(),
    });
    const data = await this.parseResponse(res, url);
    if (!res.ok) {
      throw new Error(data.message || 'Active consent is required to access patient FHIR data.');
    }
    return data;
  }

  // ==========================================================================
  // PATIENT NOTIFICATIONS
  // ==========================================================================

  public static async getPatientNotifications(): Promise<{ notifications: NotificationItem[]; unreadCount: number }> {
    const url = '/api/patient/me/notifications';
    const res = await fetch(url, {
      headers: this.getAuthHeaders(),
    });
    if (!res.ok) {
      return { notifications: [], unreadCount: 0 };
    }
    const data = await res.json();
    return {
      notifications: data.notifications || [],
      unreadCount: data.unreadCount || 0,
    };
  }

  public static async markNotificationRead(id: string): Promise<boolean> {
    const url = `/api/patient/me/notifications/${id}/read`;
    const res = await fetch(url, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
    });
    if (!res.ok) return false;
    const data = await res.json();
    return data.success;
  }

  public static async markAllNotificationsRead(): Promise<boolean> {
    const url = '/api/patient/me/notifications/read-all';
    const res = await fetch(url, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
    });
    if (!res.ok) return false;
    const data = await res.json();
    return data.success;
  }

  // 5. Get Authenticated Patient Medical Records (with optional filter/search/sort)
  public static async getMedicalRecords(params?: {
    search?: string;
    category?: string;
    recordType?: string;
    sortBy?: string;
  }): Promise<MedicalRecord[]> {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.category) query.set('category', params.category);
    if (params?.recordType) query.set('recordType', params.recordType);
    if (params?.sortBy) query.set('sortBy', params.sortBy);

    const queryString = query.toString() ? `?${query.toString()}` : '';
    const res = await fetch(`/api/patient/me/medical-records${queryString}`, {
      headers: this.getAuthHeaders(),
    });
    if (!res.ok) {
      throw new Error('Failed to fetch medical records');
    }
    const data = await res.json();
    return data.records || [];
  }

  // 6. Get Single Medical Record Details (Triggering Access Audit)
  public static async getMedicalRecord(id: string): Promise<MedicalRecord> {
    const res = await fetch(`/api/patient/me/medical-records/${id}`, {
      headers: this.getAuthHeaders(),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || 'Failed to retrieve medical record details');
    }
    const data = await res.json();
    return data.record;
  }

  // 7. Add Medical Record to Authenticated Patient (JSON Entry)
  public static async addMedicalRecord(record: Partial<MedicalRecord>): Promise<MedicalRecord> {
    const res = await fetch('/api/patient/me/medical-records', {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(record),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || 'Failed to add medical record');
    }
    const data = await res.json();
    return data.record;
  }

  // 8. Upload Medical Record with File Attachment (Multipart FormData)
  public static async uploadMedicalRecord(formData: FormData): Promise<MedicalRecord> {
    const token = this.getToken();
    const res = await fetch('/api/patient/me/medical-records/upload', {
      method: 'POST',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.message || 'Failed to upload medical document');
    }
    return data.record;
  }

  // 9. Update Medical Record
  public static async updateMedicalRecord(
    id: string,
    updates: Partial<MedicalRecord>
  ): Promise<MedicalRecord> {
    const res = await fetch(`/api/patient/me/medical-records/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(updates),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || 'Failed to update medical record');
    }
    const data = await res.json();
    return data.record;
  }

  // 10. Delete Medical Record
  public static async deleteMedicalRecord(id: string): Promise<boolean> {
    const res = await fetch(`/api/patient/me/medical-records/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || 'Failed to delete medical record');
    }
    const data = await res.json();
    return data.success;
  }

  // 11. Fetch Secure Document as Blob/Object URL (Passes Auth Header)
  public static async fetchDocumentBlob(
    recordId: string,
    download: boolean = false
  ): Promise<{ blob: Blob; url: string; filename?: string; mimeType: string }> {
    const token = this.getToken();
    const res = await fetch(
      `/api/patient/me/medical-records/${recordId}/document${download ? '?download=true' : ''}`,
      {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      }
    );

    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: 'Failed to stream document' }));
      throw new Error(err.message || 'Failed to stream document from secure vault');
    }

    const mimeType = res.headers.get('Content-Type') || 'application/octet-stream';
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    return { blob, url, mimeType };
  }

  // 12. Get Authenticated Patient Consents
  public static async getConsents(): Promise<ConsentRecord[]> {
    const res = await fetch('/api/patient/me/consents', {
      headers: this.getAuthHeaders(),
    });
    if (!res.ok) {
      throw new Error('Failed to fetch consents');
    }
    const data = await res.json();
    return data.consents || [];
  }

  // 13. Proactive Grant Consent
  public static async grantConsent(payload: {
    hospitalId: string;
    requestedByHospital: string;
    doctorName?: string;
    doctorRegistration?: string;
    purpose: string;
    recordsShared: string[];
    durationHours?: number;
    durationOption?: string;
  }): Promise<ConsentRecord> {
    const res = await fetch('/api/patient/me/consents', {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.message || 'Failed to grant consent');
    }
    return data.consent;
  }

  // 14. Approve Pending Consent Request
  public static async approveConsent(
    consentId: string,
    payload?: { recordsShared?: string[]; durationHours?: number }
  ): Promise<ConsentRecord> {
    const res = await fetch(`/api/patient/me/consents/${consentId}/approve`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(payload || {}),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.message || 'Failed to approve consent request');
    }
    return data.consent;
  }

  // 15. Reject Pending Consent Request
  public static async rejectConsent(consentId: string, reason?: string): Promise<boolean> {
    const res = await fetch(`/api/patient/me/consents/${consentId}/reject`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ reason }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.message || 'Failed to reject consent request');
    }
    return true;
  }

  // 16. Revoke Consent
  public static async revokeConsent(consentId: string): Promise<boolean> {
    const res = await fetch(`/api/patient/me/consents/${consentId}/revoke`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
    });
    if (!res.ok) return false;
    const data = await res.json();
    return data.success;
  }

  // 17. Hospital: Create Consent Request (Secure Provider Migration)
  public static async createHospitalConsentRequest(payload: {
    patientId: string;
    hospitalId: string;
    requestedByHospital: string;
    doctorName?: string;
    doctorRegistration?: string;
    purpose: string;
    recordsShared: string[];
    durationHours?: number;
    durationOption?: string;
  }): Promise<ConsentRecord> {
    return this.createProviderConsentRequest({
      patientId: payload.patientId,
      purpose: payload.purpose,
      recordsShared: payload.recordsShared,
      durationHours: payload.durationHours,
      durationOption: payload.durationOption,
    });
  }

  // 18. Hospital: Fetch Consents (Secure Provider Migration)
  public static async getHospitalConsents(hospitalId?: string): Promise<ConsentRecord[]> {
    return this.getProviderConsents();
  }

  // 19. Hospital: Fetch Patient Records via Active Consent (Secure Provider Migration)
  public static async getHospitalPatientRecords(params: {
    hospitalId: string;
    patientId: string;
    category?: string;
    doctorName?: string;
    hospitalName?: string;
  }): Promise<{ consent: ConsentRecord; records: MedicalRecord[]; patient: any }> {
    return this.getProviderPatientRecords(params.patientId, params.category);
  }

  // 20. Patient Self-Service: Download / Export ABDM FHIR R4 Bundle
  public static async getMyFhirBundle(): Promise<any> {
    const url = '/api/patient/me/fhir/bundle';
    const res = await fetch(url, {
      headers: this.getAuthHeaders(),
    });
    const data = await this.parseResponse(res, url);
    if (!res.ok) {
      throw new Error(data.message || 'Failed to export FHIR Bundle.');
    }
    return data;
  }

  // 21. Hospital: Retrieve Patient ABDM FHIR R4 Bundle (Consent-Gated, Secure Provider Migration)
  public static async getHospitalPatientFhirBundle(params: {
    hospitalId: string;
    patientId: string;
    doctorName?: string;
    hospitalName?: string;
  }): Promise<any> {
    return this.getProviderPatientFhirBundle(params.patientId);
  }

  // 9. Get Authenticated Patient Emergency Profile
  public static async getEmergencyProfile(): Promise<any> {
    const res = await fetch('/api/patient/me/emergency-profile', {
      headers: this.getAuthHeaders(),
    });
    if (!res.ok) {
      throw new Error('Failed to fetch emergency profile');
    }
    return res.json();
  }

  // 10. Update Authenticated Patient Emergency Profile
  public static async updateEmergencyProfile(updates: any): Promise<any> {
    const res = await fetch('/api/patient/me/emergency-profile', {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(updates),
    });
    if (!res.ok) {
      throw new Error('Failed to update emergency profile');
    }
    return res.json();
  }

  // 11. Generate New Emergency Token
  public static async generateEmergencyToken(expiryDays: number = 365): Promise<any> {
    const res = await fetch('/api/patient/me/emergency-token', {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ expiryDays }),
    });
    if (!res.ok) {
      throw new Error('Failed to generate emergency QR token');
    }
    return res.json();
  }

  // 12. Revoke Emergency Token
  public static async revokeEmergencyToken(tokenId: string): Promise<boolean> {
    const res = await fetch(`/api/emergency-token/${tokenId}/revoke`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
    });
    if (!res.ok) return false;
    const data = await res.json();
    return data.success;
  }

  // 13. Get Authenticated Patient Audit Logs
  public static async getAuditLogs(): Promise<any[]> {
    const res = await fetch('/api/patient/me/audit-logs', {
      headers: this.getAuthHeaders(),
    });
    if (!res.ok) {
      throw new Error('Failed to fetch audit logs');
    }
    const data = await res.json();
    return data.logs || [];
  }

  // ==========================================================================
  // PRIVACY-PRESERVING HEALTH RESEARCH & GOVERNMENT INTELLIGENCE (STEP 9)
  // ==========================================================================

  // 14. Get Patient's Research Consent Status
  public static async getResearchConsent(): Promise<any> {
    const res = await fetch('/api/patient/me/research-consent', {
      headers: this.getAuthHeaders(),
    });
    if (!res.ok) {
      throw new Error('Failed to fetch research consent status');
    }
    return res.json();
  }

  // 15. Update Patient's Research Consent (Opt-in, Opt-out, or Withdraw)
  public static async updateResearchConsent(
    status: 'OPTED_IN' | 'OPTED_OUT' | 'WITHDRAWN',
    permittedCategories?: string[]
  ): Promise<any> {
    const res = await fetch('/api/patient/me/research-consent', {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ status, permittedCategories }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || 'Failed to update research consent');
    }
    return res.json();
  }

  // 16. Research Categories & Policy Metadata
  public static async getResearchCategories(): Promise<any> {
    const res = await fetch('/api/research/categories');
    if (!res.ok) {
      throw new Error('Failed to fetch research categories');
    }
    return res.json();
  }

  // 17. Query Research Aggregates (Server-Side Enforced Thresholds)
  public static async queryResearchAggregates(filters: any, researcherName?: string): Promise<any> {
    const res = await fetch('/api/research/query', {
      method: 'POST',
      headers: this.getProviderAuthHeaders(),
      body: JSON.stringify({ ...filters, researcherName }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || 'Research query failed');
    }
    const data = await res.json();
    return data.data;
  }

  // 18. Export Research Aggregated Dataset
  public static async exportResearchData(
    filters: any,
    format: 'json' | 'csv' = 'csv',
    researcherName?: string
  ): Promise<{ blob: Blob; filename: string }> {
    const queryParams = new URLSearchParams({
      format,
      diseaseCategory: filters.diseaseCategory || 'ALL',
      geographicRegion: filters.geographicRegion || 'ALL',
      observationPeriod: filters.observationPeriod || 'ALL',
      ageBand: filters.ageBand || 'ALL',
      includeDevData: String(filters.includeDevData !== false),
      ...(researcherName ? { researcherName } : {}),
    });

    const res = await fetch(`/api/research/export?${queryParams.toString()}`);
    if (!res.ok) {
      throw new Error('Failed to export research data');
    }

    const disposition = res.headers.get('Content-Disposition') || '';
    let filename = `swasthya_research_export_${new Date().toISOString().slice(0, 10)}.${format}`;
    const filenameMatch = disposition.match(/filename="?([^"]+)"?/);
    if (filenameMatch && filenameMatch[1]) {
      filename = filenameMatch[1];
    }

    const blob = await res.blob();
    return { blob, filename };
  }

  // 19. Overview Health Intelligence Stats
  public static async getResearchOverview(): Promise<any> {
    const res = await fetch('/api/research/overview');
    if (!res.ok) {
      throw new Error('Failed to fetch intelligence overview');
    }
    const data = await res.json();
    return data.overview;
  }

  // 20. Researcher Authentication
  public static async loginResearcher(
    identifier: string = 'researcher@icmr.gov.in',
    password: string = 'Password@123'
  ): Promise<any> {
    const res = await fetch('/api/research/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.message || 'Researcher login failed');
    }
    if (data.token) {
      this.setProviderToken(data.token);
    }
    return data;
  }
}

