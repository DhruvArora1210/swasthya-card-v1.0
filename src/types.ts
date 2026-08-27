/**
 * Swasthya Card — Digital Health Lifeline
 * Core TypeScript Data Models & Types
 */

export type RoleView =
  | 'patient'
  | 'emergency-responder'
  | 'hospital-portal'
  | 'schemes-engine'
  | 'health-alerts'
  | 'medicine-locator'
  | 'health-intelligence';
export type UserRole = 'patient' | 'emergency' | 'hospital' | 'schemes' | 'alerts' | 'medicines' | 'intelligence';

export type LanguageCode = 'en' | 'hi';

export interface EmergencyProfile {
  id: string;
  patientId: string;
  emergencyToken: string; // Secure random token, e.g. "emg_tok_8829a1f"
  tokenCreatedAt: string;
  tokenExpiresAt: string;
  bloodGroup: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
  criticalAllergies: Array<{
    allergen: string;
    severity: 'Life-Threatening' | 'Severe' | 'Moderate';
    reaction: string;
  }>;
  chronicConditions: Array<{
    name: string;
    diagnosedYear?: number;
    notes?: string;
  }>;
  criticalMedications: Array<{
    name: string;
    dosage: string;
    frequency: string;
    criticalFor: string;
  }>;
  emergencyContacts: Array<{
    name: string;
    relation: string;
    phone: string;
    isPrimary: boolean;
  }>;
  organDonorStatus: boolean;
  pacemakerOrImplant?: string;
  specialEmergencyInstructions?: string;
}

export interface Patient {
  id: string;
  abhaId: string; // e.g. "91-4821-3940-2918"
  abhaAddress: string; // e.g. "ramesh.sharma@abdm"
  fullName: string;
  gender: 'Male' | 'Female' | 'Other';
  dateOfBirth: string;
  age: number;
  phone: string;
  email?: string;
  address: {
    line: string;
    district: string;
    state: string;
    pinCode: string;
  };
  householdIncomeAnnual: number; // in INR
  rationCardType: 'BPL' | 'AAY' | 'APL' | 'None';
  disabilityStatus: boolean;
  disabilityPercentage?: number;
  familyDependentsCount: number;
  swasthyaHealthScore: number; // 0 to 100
  scoreFactors: {
    regularMonitoring: number; // out of 30
    chronicManagement: number; // out of 30
    preventiveVaccination: number; // out of 20
    healthRecordCompleteness: number; // out of 20
  };
  emergencyProfile: EmergencyProfile;
}

export type RecordCategory =
  | 'prescription'
  | 'lab-report'
  | 'discharge-summary'
  | 'imaging-radiology'
  | 'consultation-note'
  | 'vaccination'
  | 'diagnosis-condition'
  | 'other';

export interface MedicalRecordFileReference {
  fileId: string;
  fileName: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
  sha256Hash: string;
}

export interface ExtractedVital {
  metric: string;
  value: string;
  referenceRange?: string;
  status: 'Normal' | 'Elevated' | 'Low' | 'Critical';
}

export interface AISummaryData {
  summary: string;
  keyFindings: string[];
  extractedVitals: ExtractedVital[];
  flaggedObservations: string[];
  suggestedFollowUpQuestions: string[];
  disclaimer: string;
  generatedAt: string;
  modelUsed: string;
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  recordType?: string;
  category: RecordCategory | string;
  title: string;
  provider?: string;
  hospitalName: string;
  hospitalId: string;
  doctorName: string;
  doctorRegistration: string;
  recordDate?: string;
  date: string;
  description?: string;
  rawClinicalText: string;
  fileReference?: MedicalRecordFileReference;
  originalDocumentUrl?: string;
  verificationStatus?: 'UNVERIFIED' | 'HOSPITAL_VERIFIED' | 'PENDING_VERIFICATION' | 'REJECTED';
  isVerified: boolean;
  verificationHash: string;
  createdAt?: string;
  updatedAt?: string;
  aiSummary?: AISummaryData;
  confidentialityLevel: 'General' | 'Sensitive-Restricted';
}

export interface Hospital {
  id: string;
  name: string;
  hfrId: string; // Health Facility Registry ID e.g. "IN-DL-AIIMS-001"
  type: 'Public / Apex Institute' | 'District Hospital' | 'Empanelled Private Hospital' | 'Primary Health Centre';
  city: string;
  state: string;
  isVerifiedMock: boolean;
  activeDoctor: {
    name: string;
    regNumber: string;
    department: string;
  };
}

export interface SchemeRule {
  field: 'age' | 'annualHouseholdIncome' | 'state' | 'disabilityStatus' | 'chronicCondition' | 'rationCardType' | 'gender';
  operator: 'gte' | 'lte' | 'eq' | 'in' | 'contains';
  value: any;
  ruleExplanation: string;
}

export interface GovernmentScheme {
  id: string;
  schemeCode: string;
  title: string;
  ministry: string;
  level: 'Central' | 'State';
  applicableStates?: string[];
  maxFinancialBenefit: string;
  benefitsSummary: string;
  requiredDocuments: string[];
  rules: SchemeRule[];
  officialPortalUrl: string;
  officialSourceLabel: string;
  category: 'Hospitalisation Cover' | 'Senior Citizen Aid' | 'Maternal Health' | 'Disability Support';
}

export interface SchemeEligibilityResult {
  scheme: GovernmentScheme;
  isEligible: boolean;
  matchedCriteria: string[];
  unmetCriteria: string[];
  recommendationAction: string;
  confidence: 'High (Deterministic Rule Match)' | 'Requires Additional Document Verification';
}

export interface HealthAlert {
  id: string;
  pinCode: string;
  district: string;
  state: string;
  disease: string;
  trend: 'Increasing' | 'Stable' | 'Decreasing';
  severity: 'High' | 'Moderate' | 'Low';
  reportedCasesCount: number;
  reportedDate: string;
  publicAdvisory: string;
  recommendedActions: string[];
  isSimulatedDemo: boolean;
}

export interface EmergencyAccessLog {
  id: string;
  patientId: string;
  emergencyToken: string;
  timestamp: string;
  accessedByRole: 'Paramedic / 108 Ambulance' | 'ED Doctor' | 'Public First Responder' | 'Hospital Triage Desk' | string;
  facilityOrUnit: string;
  locationPincode?: string;
  reasonForAccess: string;
  dataExposedLevel: 'Emergency Critical Profile Only (Minimal Disclosure)' | string;
  status?: 'SUCCESS' | 'FAILED_REVOKED' | 'FAILED_EXPIRED' | string;
  reason?: string;
  clientIp?: string;
  accessType?: string;
}

export interface ConsentRecord {
  id: string;
  patientId: string;
  requestedByHospital: string;
  hospitalId?: string;
  doctorName?: string;
  doctorRegistration?: string;
  purpose: string;
  recordsShared: string[];
  grantedAt?: string;
  grantedOn?: string;
  requestedAt?: string;
  requestedOn?: string;
  expiresAt: string;
  durationOption?: string;
  status: 'Active' | 'Pending' | 'Revoked' | 'Expired' | 'Rejected';
}

export interface UserAccount {
  id: string;
  phone: string;
  email?: string;
  fullName: string;
  createdAt: string;
  lastLoginAt?: string;
}

export interface AuthSession {
  user: UserAccount;
  patient: Patient;
  token: string;
}

export interface MedicineItem {
  id: string;
  genericName: string;
  brandedName: string;
  dosage: string;
  form: 'Tablet' | 'Capsule' | 'Syrup' | 'Injection' | 'Inhaler' | 'Ointment';
  category: 'Cardiovascular' | 'Diabetes' | 'Antibiotic' | 'Analgesic / Pain' | 'Gastrointestinal' | 'Respiratory' | 'Vitamins & Minerals';
  therapeuticUse: string;
  janAushadhiPriceInr: number; // e.g. 14.50
  brandedMarketPriceInr: number; // e.g. 112.00
  savingsPercentage: number; // e.g. 87%
  packSize: string; // e.g. "Strip of 10 Tablets"
  prescriptionRequired: boolean;
  commonBrandExamples: string[];
}

export interface PharmacyStore {
  id: string;
  name: string;
  type: string;
  isJanAushadhiKendra?: boolean;
  address: string;
  district: string;
  state: string;
  pinCode: string;
  distanceKm: number;
  phone: string;
  rating?: number;
  isOpenNow?: boolean;
  isOpen24Hours?: boolean;
  timings?: string;
  latitude?: number;
  longitude?: number;
  availableStockSample?: string[];
  stockAvailability?: Record<string, string>;
}

export type SystemRole =
  | 'PATIENT'
  | 'DOCTOR'
  | 'PROVIDER'
  | 'HOSPITAL_ADMIN'
  | 'HEALTH_AUTHORITY'
  | 'SYSTEM_ADMIN';

export interface ProviderProfile {
  id?: string;
  providerId?: string;
  name: string;
  role?: SystemRole;
  facilityName: string;
  facilityId: string;
  hfrId?: string;
  department: string;
  professionalIdentifier?: string; // e.g. "MCI-DL-2015-08492"
  regNumber?: string;
  specialization?: string;
  digitalCertificateValid?: boolean;
  isVerified?: boolean;
  email?: string;
  phone?: string;
}

export interface ProviderUserAccount extends UserAccount {
  role?: SystemRole;
  providerId?: string;
  providerProfile?: ProviderProfile;
  facilityId?: string;
  regNumber?: string;
}

export interface ProviderAuthSession {
  user: ProviderUserAccount;
  provider: ProviderProfile;
  token: string;
}

export interface PatientSearchResult {
  id: string;
  fullName: string;
  maskedPhone: string;
  gender: string;
  age: number;
  yearOfBirth: number;
  abhaId: string;
  abhaAddress: string;
  district: string;
  state: string;
}

export interface NotificationItem {
  id: string;
  patientId: string;
  type: 'CONSENT_REQUESTED' | 'RECORD_CREATED' | 'EMERGENCY_ACCESSED' | 'ALERT_ISSUED';
  title: string;
  message: string;
  providerName?: string;
  facilityName?: string;
  recordType?: string;
  recordId?: string;
  consentId?: string;
  date?: string;
  time?: string;
  timestamp?: string;
  actionUrl?: string;
  isRead: boolean;
  createdAt: string;
}

export type ResearchConsentStatus = 'OPTED_IN' | 'OPTED_OUT' | 'WITHDRAWN';

export interface ResearchConsent {
  id: string;
  patientId?: string;
  status: ResearchConsentStatus;
  permittedCategories: string[];
  purpose: string;
  createdAt: string;
  updatedAt: string;
  withdrawnAt?: string | null;
  privacyNoticeSummary?: string;
}

export interface ResearchObservation {
  researchObservationId: string;
  diseaseCategory: string;
  treatmentCategory: string;
  recordedOutcome: 'IMPROVED' | 'NO_CHANGE' | 'ADVERSE_EVENT' | 'DETERIORATED';
  outcomeCategory: 'CLINICAL_RECOVERY' | 'STABILIZED' | 'UNRESPONSIVE' | 'ADVERSE_DRUG_REACTION' | 'DISEASE_PROGRESSION';
  adverseEventDescription?: string;
  ageBand: '0-17' | '18-29' | '30-49' | '50-69' | '70+';
  gender: 'Male' | 'Female' | 'Other';
  geographicRegion: string;
  observationPeriod: string;
  sourceCategory: 'OPD_CONSULTATION' | 'DIAGNOSTIC_LAB' | 'INPATIENT_DISCHARGE' | 'EMERGENCY_TRIAGE';
  createdAt: string;
  isDevelopmentData: boolean;
}

export interface ResearchQueryFilter {
  diseaseCategory?: string;
  treatmentCategory?: string;
  geographicRegion?: string;
  observationPeriod?: string;
  ageBand?: string;
  outcomeCategory?: string;
  includeDevData?: boolean;
}

export interface ResearchAggregateResult {
  totalObservations: number;
  isSuppressed: boolean;
  suppressionReason?: string;
  minThreshold: number;
  appliedFilters: ResearchQueryFilter;
  outcomeCounts?: {
    improved: number;
    noChange: number;
    adverseEvent: number;
    deteriorated: number;
  };
  outcomePercentages?: {
    improvedPct: number;
    noChangePct: number;
    adverseEventPct: number;
    deterioratedPct: number;
  };
  diseaseBreakdown?: Array<{ name: string; count: number; isSuppressed: boolean }>;
  treatmentBreakdown?: Array<{ name: string; count: number; isSuppressed: boolean }>;
  regionBreakdown?: Array<{ region: string; count: number; isSuppressed: boolean }>;
  ageBandBreakdown?: Array<{ ageBand: string; count: number; isSuppressed: boolean }>;
  periodTrend?: Array<{ period: string; count: number; isSuppressed: boolean }>;
  disclaimer: string;
  complianceNotice: string;
  generatedAt: string;
  sourceDataset: string;
}

export interface ResearchIntelligenceOverview {
  totalConsentedPatients: number;
  totalResearchObservations: number;
  developmentObservationsCount: number;
  consentedObservationsCount: number;
  privacyKAnonymityThreshold: number;
  monitoredDiseaseCount: number;
  activeRegionsCount: number;
  recentAuditEvents: Array<{
    id: string;
    action: string;
    timestamp: string;
    details: string;
    actor: string;
  }>;
}



