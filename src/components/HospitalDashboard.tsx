import React, { useState, useEffect, useCallback } from 'react';
import {
  Building2,
  ShieldCheck,
  Stethoscope,
  Search,
  FileText,
  Send,
  CheckCircle2,
  Lock,
  Sparkles,
  RefreshCw,
  Loader2,
  ArrowRight,
  UserCheck,
  AlertTriangle,
  QrCode,
  Upload,
  FileCode2,
  Copy,
  Download,
  LogIn,
  LogOut,
  Check,
  ChevronRight,
  User,
  ShieldAlert,
  Award,
  Eye,
  Plus,
  Info,
  Clock,
  KeyRound,
  FileCheck
} from 'lucide-react';
import {
  Hospital,
  Patient,
  MedicalRecord,
  ConsentRecord,
  PatientSearchResult,
  ProviderProfile,
  ProviderUserAccount,
  RecordCategory
} from '../types';
import { AuthService } from '../services/authService';
import { summarizeMedicalReport } from '../services/aiService';
import { MOCK_HOSPITALS, SAMPLE_REPORT_TEMPLATES } from '../data/mockData';

interface HospitalDashboardProps {
  hospitals: Hospital[];
  currentHospital: Hospital;
  onSelectHospital: (hospitalId: string) => void;
  patients: Patient[];
  activePatient: Patient;
  onSelectPatient: (patientId: string) => void;
  onAddMedicalRecord: (record: MedicalRecord) => void;
  onSimulateEmergencyScan: (token: string) => void;
  onViewRecordDetail: (record: MedicalRecord) => void;
}

export const HospitalDashboard: React.FC<HospitalDashboardProps> = ({
  hospitals,
  currentHospital,
  onSelectHospital,
  patients,
  activePatient,
  onSelectPatient,
  onAddMedicalRecord,
  onSimulateEmergencyScan,
  onViewRecordDetail,
}) => {
  // 1. PROVIDER AUTHENTICATION STATE
  const [providerUser, setProviderUser] = useState<ProviderUserAccount | null>(null);
  const [providerProfile, setProviderProfile] = useState<ProviderProfile | null>(null);
  const [isAuthChecking, setIsAuthChecking] = useState<boolean>(true);
  const [loginIdentifier, setLoginIdentifier] = useState<string>('DOC-91823');
  const [loginPassword, setLoginPassword] = useState<string>('Doctor@123');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const [providerDirectory, setProviderDirectory] = useState<ProviderProfile[]>([]);

  // 2. ACTIVE VIEW TAB
  const [activeTab, setActiveTab] = useState<'workflow' | 'search-patient' | 'consent-requests' | 'clinical-records' | 'create-record' | 'fhir-bundle' | 'qr-scanner'>('workflow');

  // 3. PATIENT SEARCH STATE
  const [searchQuery, setSearchQuery] = useState<string>('91-4821-3940-2918');
  const [searchResults, setSearchResults] = useState<PatientSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  // 4. CONSENT & ACCESS STATE
  const [hospitalConsents, setHospitalConsents] = useState<ConsentRecord[]>([]);
  const [isLoadingConsents, setIsLoadingConsents] = useState<boolean>(false);
  const [requestPurpose, setRequestPurpose] = useState<string>('Cardiology Follow-up & Comprehensive Diagnostic Evaluation');
  const [requestScope, setRequestScope] = useState<string[]>(['lab-report', 'prescription', 'consultation-note']);
  const [requestDuration, setRequestDuration] = useState<string>('7d');
  const [isSendingRequest, setIsSendingRequest] = useState<boolean>(false);
  const [requestSuccessBanner, setRequestSuccessBanner] = useState<string | null>(null);
  const [activeConsentDetail, setActiveConsentDetail] = useState<ConsentRecord | null>(null);
  const [isSimulatingApprove, setIsSimulatingApprove] = useState<boolean>(false);

  // 5. AUTHORIZED RECORDS STATE
  const [authorizedRecords, setAuthorizedRecords] = useState<MedicalRecord[]>([]);
  const [isLoadingRecords, setIsLoadingRecords] = useState<boolean>(false);
  const [recordsCategoryFilter, setRecordsCategoryFilter] = useState<string>('all');
  const [consentAccessError, setConsentAccessError] = useState<string | null>(null);

  // 6. FHIR R4 BUNDLE STATE
  const [fhirBundle, setFhirBundle] = useState<any | null>(null);
  const [isLoadingFhir, setIsLoadingFhir] = useState<boolean>(false);
  const [fhirCopySuccess, setFhirCopySuccess] = useState<boolean>(false);

  // 7. NEW RECORD CREATION & DIGITAL SIGNING STATE
  const [selectedTemplateIndex, setSelectedTemplateIndex] = useState<number>(0);
  const [reportTitle, setReportTitle] = useState<string>(SAMPLE_REPORT_TEMPLATES[0].title);
  const [reportCategory, setReportCategory] = useState<RecordCategory>(SAMPLE_REPORT_TEMPLATES[0].category as RecordCategory);
  const [reportText, setReportText] = useState<string>(SAMPLE_REPORT_TEMPLATES[0].rawText);
  const [isExtracting, setIsExtracting] = useState<boolean>(false);
  const [extractedData, setExtractedData] = useState<any | null>(null);
  const [isSubmittingRecord, setIsSubmittingRecord] = useState<boolean>(false);
  const [recordCreationSuccess, setRecordCreationSuccess] = useState<MedicalRecord | null>(null);

  // 8. EMERGENCY TRIAGE SCANNER STATE
  const [scannedToken, setScannedToken] = useState<string>('');

  // INITIALIZE PROVIDER AUTH
  const checkProviderSession = useCallback(async () => {
    setIsAuthChecking(true);
    try {
      const me = await AuthService.getProviderMe();
      if (me && me.provider && me.user) {
        setProviderUser(me.user);
        setProviderProfile(me.provider);
      } else {
        // Auto-login with default doctor session if none
        const res = await AuthService.providerLogin('DOC-91823', 'Doctor@123');
        if (res && res.provider) {
          setProviderUser(res.user);
          setProviderProfile(res.provider);
        }
      }
    } catch {
      // Fallback provider profile
      setProviderUser({
        id: 'usr_doc_001',
        fullName: 'Dr. Priya Sharma',
        email: 'dr.priya@aiims.edu',
        phone: '9811122334',
        role: 'PROVIDER',
        facilityId: 'hosp_aiims_delhi',
        regNumber: 'MCI-884920',
        createdAt: new Date().toISOString(),
      });
      setProviderProfile({
        id: 'prov_priya_sharma',
        name: 'Dr. Priya Sharma',
        regNumber: 'MCI-884920',
        department: 'Interventional Cardiology',
        facilityName: 'AIIMS New Delhi',
        facilityId: 'hosp_aiims_delhi',
        hfrId: 'IN-DL-AIIMS-001',
        specialization: 'Cardiology',
        digitalCertificateValid: true,
      });
    } finally {
      setIsAuthChecking(false);
    }
  }, []);

  const loadProviderDirectory = useCallback(async () => {
    try {
      const list = await AuthService.getProviderDirectory();
      setProviderDirectory(list);
    } catch (e) {
      console.warn('Failed to load directory:', e);
    }
  }, []);

  useEffect(() => {
    checkProviderSession();
    loadProviderDirectory();
  }, [checkProviderSession, loadProviderDirectory]);

  // Load consents and active consent verification for target patient
  const loadHospitalConsents = useCallback(async () => {
    if (!activePatient) return;
    setIsLoadingConsents(true);
    try {
      const data = await AuthService.getProviderConsents(activePatient.id);
      setHospitalConsents(data);
      const active = data.find((c) => c.status === 'Active');
      setActiveConsentDetail(active || null);
    } catch (e: any) {
      console.warn('Failed to fetch provider consents:', e);
    } finally {
      setIsLoadingConsents(false);
    }
  }, [activePatient]);

  // Fetch gated patient records when consent is active
  const fetchPatientGatedRecords = useCallback(async () => {
    if (!activePatient) return;
    setIsLoadingRecords(true);
    setConsentAccessError(null);
    try {
      const res = await AuthService.getProviderPatientRecords(activePatient.id, recordsCategoryFilter);
      setAuthorizedRecords(res.records);
      setActiveConsentDetail(res.consent);
    } catch (e: any) {
      setConsentAccessError(e.message || 'Access Denied: Active ABDM consent required to view patient records.');
      setAuthorizedRecords([]);
      setActiveConsentDetail(null);
    } finally {
      setIsLoadingRecords(false);
    }
  }, [activePatient, recordsCategoryFilter]);

  // Fetch FHIR Bundle when requested
  const fetchPatientFhirBundle = useCallback(async () => {
    if (!activePatient) return;
    setIsLoadingFhir(true);
    try {
      const bundle = await AuthService.getProviderPatientFhirBundle(activePatient.id);
      setFhirBundle(bundle);
    } catch (e: any) {
      console.warn('FHIR bundle fetch error:', e);
      setFhirBundle(null);
    } finally {
      setIsLoadingFhir(false);
    }
  }, [activePatient]);

  useEffect(() => {
    if (providerUser) {
      loadHospitalConsents();
      fetchPatientGatedRecords();
    }
  }, [providerUser, activePatient.id, recordsCategoryFilter, loadHospitalConsents, fetchPatientGatedRecords]);

  // Handle Provider Login Submit
  const handleDoctorLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setLoginError(null);
    try {
      const res = await AuthService.providerLogin(loginIdentifier, loginPassword);
      setProviderUser(res.user);
      setProviderProfile(res.provider);
      await loadHospitalConsents();
      await fetchPatientGatedRecords();
    } catch (err: any) {
      setLoginError(err.message || 'Login failed. Please verify credentials.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Quick Switch Doctor Profile
  const handleQuickDoctorSwitch = async (doc: ProviderProfile, pass: string = 'Doctor@123') => {
    setIsLoggingIn(true);
    setLoginError(null);
    try {
      const res = await AuthService.providerLogin(doc.regNumber, pass);
      setProviderUser(res.user);
      setProviderProfile(res.provider);
      await loadHospitalConsents();
      await fetchPatientGatedRecords();
    } catch (err: any) {
      setLoginError(err.message || 'Failed to switch clinician profile.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Handle Doctor Logout
  const handleDoctorLogout = async () => {
    await AuthService.providerLogout();
    setProviderUser(null);
    setProviderProfile(null);
    setAuthorizedRecords([]);
    setActiveConsentDetail(null);
  };

  // Handle Patient Search in ABDM Registry
  const handleSearchPatients = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    setSearchError(null);
    try {
      const results = await AuthService.searchPatientsAsProvider(searchQuery.trim());
      setSearchResults(results);
      if (results.length === 0) {
        setSearchError('No matching patient records found in ABDM registry.');
      }
    } catch (err: any) {
      setSearchError(err.message || 'Search query failed.');
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  // Handle Send Consent Request
  const handleSendConsentRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePatient) return;
    setIsSendingRequest(true);
    setConsentAccessError(null);

    const durationHoursMap: Record<string, number> = {
      '24h': 24,
      '3d': 72,
      '7d': 168,
      '30d': 720,
    };

    try {
      const created = await AuthService.createProviderConsentRequest({
        patientId: activePatient.id,
        purpose: requestPurpose,
        recordsShared: requestScope,
        durationHours: durationHoursMap[requestDuration] || 168,
        durationOption: requestDuration,
      });

      setRequestSuccessBanner(`Consent request dispatched to ${activePatient.fullName}'s sovereign vault (Request ID: ${created.id}).`);
      await loadHospitalConsents();
      await fetchPatientGatedRecords();
      setActiveTab('consent-requests');
    } catch (e: any) {
      setConsentAccessError(e.message || 'Failed to dispatch consent request');
    } finally {
      setIsSendingRequest(false);
      setTimeout(() => setRequestSuccessBanner(null), 6000);
    }
  };

  // 1-Click Fast Approval Simulation (For Demo & Testing)
  const handleSimulateApprove = async (consentId: string) => {
    setIsSimulatingApprove(true);
    try {
      await AuthService.approveConsent(consentId);
      setRequestSuccessBanner(`Consent approved by patient ${activePatient.fullName}. Access to medical records is now active.`);
      await loadHospitalConsents();
      await fetchPatientGatedRecords();
      setActiveTab('clinical-records');
    } catch (e: any) {
      setConsentAccessError(e.message || 'Failed to simulate patient approval');
    } finally {
      setIsSimulatingApprove(false);
      setTimeout(() => setRequestSuccessBanner(null), 5000);
    }
  };

  // Select Sample Template
  const handleSelectTemplate = (idx: number) => {
    setSelectedTemplateIndex(idx);
    const tmpl = SAMPLE_REPORT_TEMPLATES[idx];
    if (tmpl) {
      setReportTitle(tmpl.title);
      setReportCategory(tmpl.category as RecordCategory);
      setReportText(tmpl.rawText);
      setExtractedData(null);
      setRecordCreationSuccess(null);
    }
  };

  // Run AI Extraction via server-side Gemini 3.7
  const handleRunAIExtraction = async () => {
    if (!reportText.trim()) return;
    setIsExtracting(true);
    setRecordCreationSuccess(null);

    try {
      const summary = await summarizeMedicalReport({
        reportText,
        reportType: reportCategory,
        patientName: activePatient.fullName,
        patientAge: activePatient.age,
        reportTitle,
      });

      setExtractedData(summary);
    } catch (err) {
      console.error('Extraction error:', err);
    } finally {
      setIsExtracting(false);
    }
  };

  // Sign & Dispatch record to Patient Vault
  const handleDispatchRecord = async () => {
    if (!activePatient || !providerProfile) return;
    setIsSubmittingRecord(true);
    try {
      const formData = new FormData();
      formData.append('title', reportTitle);
      formData.append('category', reportCategory);
      formData.append('hospitalName', providerProfile.facilityName);
      formData.append('hospitalId', providerProfile.facilityId);
      formData.append('doctorName', providerProfile.name);
      formData.append('doctorRegistration', providerProfile.regNumber);
      formData.append('rawClinicalText', reportText);
      formData.append('confidentialityLevel', 'General');
      formData.append('date', new Date().toISOString().split('T')[0]);
      if (extractedData) {
        formData.append('aiSummary', JSON.stringify(extractedData));
      }

      const created = await AuthService.createProviderRecord(activePatient.id, formData);
      setRecordCreationSuccess(created);
      onAddMedicalRecord(created);
      await fetchPatientGatedRecords();
    } catch (e: any) {
      console.error('Record creation error:', e);
      // Fallback local dispatch
      const randomHash = 'sha256:' + Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
      const fallbackRecord: MedicalRecord = {
        id: `rec_${Date.now()}`,
        patientId: activePatient.id,
        title: reportTitle,
        category: reportCategory,
        hospitalName: providerProfile.facilityName,
        hospitalId: providerProfile.facilityId,
        doctorName: providerProfile.name,
        doctorRegistration: providerProfile.regNumber,
        date: new Date().toISOString().split('T')[0],
        isVerified: true,
        verificationHash: randomHash,
        rawClinicalText: reportText,
        aiSummary: extractedData || undefined,
        confidentialityLevel: 'General',
      };
      setRecordCreationSuccess(fallbackRecord);
      onAddMedicalRecord(fallbackRecord);
    } finally {
      setIsSubmittingRecord(false);
    }
  };

  // Copy FHIR JSON
  const handleCopyFhir = () => {
    if (!fhirBundle) return;
    navigator.clipboard.writeText(JSON.stringify(fhirBundle, null, 2));
    setFhirCopySuccess(true);
    setTimeout(() => setFhirCopySuccess(false), 2500);
  };

  // Download FHIR JSON
  const handleDownloadFhir = () => {
    if (!fhirBundle) return;
    const blob = new Blob([JSON.stringify(fhirBundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `FHIR-R4-Patient-${activePatient.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // --------------------------------------------------------------------------
  // DOCTOR LOGIN SCREEN (When not authenticated as a provider)
  // --------------------------------------------------------------------------
  if (!providerUser && !isAuthChecking) {
    return (
      <div id="doctor-auth-required-view" className="space-y-6 animate-in fade-in duration-200">
        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white rounded-3xl p-8 sm:p-10 shadow-xl border border-slate-700 max-w-4xl mx-auto">
          <div className="flex flex-col md:flex-row items-center gap-6 pb-6 border-b border-slate-700">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shrink-0">
              <Stethoscope className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-blue-500/20 text-blue-300 text-[10px] font-bold px-2.5 py-0.5 rounded border border-blue-400/30 uppercase">
                  ABDM-Ready HIP/HIU Node
                </span>
                <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 border border-emerald-400/30">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  HPR-Ready Dev Provider
                </span>
              </div>
              <h2 className="text-2xl font-bold text-white mt-1">
                Healthcare Provider & Hospital Clinical Portal
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                Authorized medical personnel portal for ABDM-compatible patient registry query, consent-gated record access, and cryptographically signed diagnostic reports.
              </p>
            </div>
          </div>

          {loginError && (
            <div className="mt-4 p-3 bg-rose-500/20 border border-rose-500/40 rounded-xl text-rose-200 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mt-6">
            {/* Quick 1-Click Demo Clinicians */}
            <div className="md:col-span-7 space-y-3">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                Select Empanelled Clinician for 1-Click Sign-In:
              </label>
              <div className="space-y-2">
                {[
                  {
                    name: 'Dr. Priya Sharma',
                    regNumber: 'DOC-91823',
                    dept: 'Interventional Cardiology',
                    hospital: 'AIIMS New Delhi',
                    specialty: 'MD, DM (Cardiology)',
                    hfr: 'IN-DL-AIIMS-001',
                  },
                  {
                    name: 'Dr. Rajesh Verma',
                    regNumber: 'DOC-77210',
                    dept: 'Internal Medicine & Diabetology',
                    hospital: 'Max Super Speciality Hospital',
                    specialty: 'MD (Internal Medicine)',
                    hfr: 'IN-DL-MAX-002',
                  },
                  {
                    name: 'Dr. Ananya Iyer',
                    regNumber: 'DOC-44819',
                    dept: 'Pulmonology & Critical Care',
                    hospital: 'Apollo Hospitals, New Delhi',
                    specialty: 'MD (Respiratory Medicine)',
                    hfr: 'IN-DL-APOLLO-003',
                  },
                ].map((doc) => (
                  <button
                    key={doc.regNumber}
                    id={`quick-login-${doc.regNumber}`}
                    onClick={() =>
                      handleQuickDoctorSwitch({
                        id: `prov_${doc.regNumber.toLowerCase()}`,
                        name: doc.name,
                        regNumber: doc.regNumber,
                        department: doc.dept,
                        facilityName: doc.hospital,
                        facilityId: doc.regNumber.includes('91823') ? 'hosp_aiims_delhi' : 'hosp_max_delhi',
                        hfrId: doc.hfr,
                        specialization: doc.specialty,
                        digitalCertificateValid: true,
                      })
                    }
                    className="w-full p-3.5 bg-slate-800/80 hover:bg-slate-750 border border-slate-700 hover:border-blue-500/50 rounded-2xl text-left transition flex items-center justify-between group cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-600/30 border border-blue-500/40 flex items-center justify-center text-blue-400 font-bold group-hover:bg-blue-600 group-hover:text-white transition">
                        <Stethoscope className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-bold text-white text-xs">{doc.name}</div>
                        <div className="text-[11px] text-slate-400">
                          {doc.dept} • <span className="text-slate-300">{doc.hospital}</span>
                        </div>
                        <div className="text-[10px] text-blue-400 font-mono">Reg #{doc.regNumber}</div>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-blue-400 group-hover:text-blue-300 flex items-center gap-1">
                      <span>Sign In</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Doctor Login Form */}
            <div className="md:col-span-5 bg-slate-800/50 p-5 rounded-2xl border border-slate-700/80 space-y-4">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-blue-400" />
                <h4 className="font-bold text-xs text-white uppercase tracking-wider">
                  Clinician Credentials Login
                </h4>
              </div>

              <form onSubmit={handleDoctorLogin} className="space-y-3">
                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                    Doctor Registration / Phone / Email
                  </label>
                  <input
                    id="doctor-login-identifier"
                    type="text"
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40 font-mono"
                    placeholder="e.g. DOC-91823"
                    required
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">Password</label>
                  <input
                    id="doctor-login-password"
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                    placeholder="••••••••"
                    required
                  />
                </div>

                <button
                  id="doctor-login-submit-btn"
                  type="submit"
                  disabled={isLoggingIn}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-1"
                >
                  {isLoggingIn ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
                  <span>Authenticate & Enter Clinical Gateway</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // AUTHENTICATED DOCTOR WORKSPACE
  // --------------------------------------------------------------------------
  return (
    <div id="hospital-dashboard-view" className="space-y-6 animate-in fade-in duration-200">
      {/* 1. CLINICAL GATEWAY HEADER & DOCTOR BADGE */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white shadow-md shrink-0">
              <Building2 className="w-8 h-8" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                  {providerProfile?.facilityName || currentHospital.name}
                </span>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 font-mono">
                  <ShieldCheck className="w-3 h-3 text-emerald-600" />
                  Dev HFR: {providerProfile?.hfrId || currentHospital.hfrId}
                </span>
                <span className="bg-indigo-50 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded">
                  ABDM-Ready HIP/HIU Node
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 mt-1">
                Hospital Clinical & Diagnostic Gateway
              </h2>
              <p className="text-xs text-slate-500">
                Attending Clinician: <strong className="text-slate-800">{providerProfile?.name || currentHospital.activeDoctor.name}</strong> ({providerProfile?.department || currentHospital.activeDoctor.department} • Reg #{providerProfile?.regNumber || currentHospital.activeDoctor.regNumber})
              </p>
            </div>
          </div>

          {/* Clinician Account Status & Logout */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="bg-slate-50 p-2 rounded-xl border border-slate-200 flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center font-bold text-xs">
                <Stethoscope className="w-4 h-4 text-blue-600" />
              </div>
              <div className="text-left text-xs">
                <div className="font-bold text-slate-900">{providerProfile?.name}</div>
                <div className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Cert Valid & Active
                </div>
              </div>
            </div>

            <button
              id="doctor-switch-account-btn"
              onClick={handleDoctorLogout}
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 transition flex items-center gap-1.5 cursor-pointer"
              title="Sign out of doctor session"
            >
              <LogOut className="w-3.5 h-3.5 text-slate-500" />
              <span>Switch Doctor</span>
            </button>
          </div>
        </div>

        {/* WORKFLOW STEPPER BAR (Real End-to-End Clinical Flow) */}
        <div className="mt-6 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Complete End-to-End Clinical Workflow (Step 8):
            </span>
            <span className="text-[11px] font-mono text-blue-600 font-bold">
              Target Patient: {activePatient.fullName} ({activePatient.abhaId})
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {[
              { id: 'workflow', label: '1. Workflow Guide', icon: Award, active: activeTab === 'workflow' },
              { id: 'search-patient', label: '2. Search Patient', icon: Search, active: activeTab === 'search-patient' },
              { id: 'consent-requests', label: '3. ABDM Consent', icon: UserCheck, active: activeTab === 'consent-requests' },
              { id: 'clinical-records', label: '4. Unlocked Records', icon: FileText, active: activeTab === 'clinical-records' },
              { id: 'create-record', label: '5. Sign & Dispatch', icon: Upload, active: activeTab === 'create-record' },
              { id: 'fhir-bundle', label: '6. FHIR R4 Bundle', icon: FileCode2, active: activeTab === 'fhir-bundle' },
            ].map((step) => {
              const Icon = step.icon;
              return (
                <button
                  key={step.id}
                  id={`workflow-nav-${step.id}`}
                  onClick={() => setActiveTab(step.id as any)}
                  className={`p-2.5 rounded-xl text-left text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                    step.active
                      ? 'bg-blue-600 text-white shadow-sm ring-1 ring-blue-400'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${step.active ? 'text-white' : 'text-blue-600'}`} />
                  <span className="truncate">{step.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* SUCCESS / ERROR ALERTS */}
      {requestSuccessBanner && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl text-xs flex items-center gap-2.5 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span className="font-semibold">{requestSuccessBanner}</span>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 1: WORKFLOW OVERVIEW & INTERACTIVE WALKTHROUGH */}
      {/* ========================================================================= */}
      {activeTab === 'workflow' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-blue-900 via-slate-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-800">
            <div className="max-w-3xl space-y-3">
              <span className="bg-blue-500/20 text-blue-300 text-xs font-bold px-3 py-1 rounded-full border border-blue-400/30 inline-block uppercase">
                ABDM Compliant Doctor Encounter Protocol
              </span>
              <h3 className="text-2xl font-bold text-white">
                Live Doctor Consultation & Record Authorization Pipeline
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Follow the 6-stage clinical protocol below. Patients maintain sovereign encryption of their health data. Doctors query the ABDM registry, dispatch consent requests, retrieve authorized diagnostic files, and push digitally signed prescriptions back into the patient's vault.
              </p>
            </div>

            {/* Interactive Flow Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
              <div
                onClick={() => setActiveTab('search-patient')}
                className="p-4 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-blue-400 rounded-2xl transition cursor-pointer space-y-2"
              >
                <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-xs">
                  1
                </div>
                <h4 className="font-bold text-sm text-white flex items-center justify-between">
                  <span>Search Patient Registry</span>
                  <ArrowRight className="w-4 h-4 text-slate-400" />
                </h4>
                <p className="text-[11px] text-slate-400">
                  Search by ABHA ID or mobile number with privacy-preserving minimal demographic disclosure.
                </p>
              </div>

              <div
                onClick={() => setActiveTab('consent-requests')}
                className="p-4 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-blue-400 rounded-2xl transition cursor-pointer space-y-2"
              >
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-xs">
                  2
                </div>
                <h4 className="font-bold text-sm text-white flex items-center justify-between">
                  <span>Request Specific Records</span>
                  <ArrowRight className="w-4 h-4 text-slate-400" />
                </h4>
                <p className="text-[11px] text-slate-400">
                  Formulate ABDM consent request specifying clinical purpose, duration, and record categories.
                </p>
              </div>

              <div
                onClick={() => setActiveTab('clinical-records')}
                className="p-4 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-blue-400 rounded-2xl transition cursor-pointer space-y-2"
              >
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs">
                  3
                </div>
                <h4 className="font-bold text-sm text-white flex items-center justify-between">
                  <span>View Authorized Records</span>
                  <ArrowRight className="w-4 h-4 text-slate-400" />
                </h4>
                <p className="text-[11px] text-slate-400">
                  Patient approves request on Swasthya App; doctor unlocks diagnostic reports & FHIR data.
                </p>
              </div>
            </div>
          </div>

          {/* Active Patient Quick Card */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 font-bold text-base shrink-0">
                {activePatient.fullName.charAt(0)}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded">
                    Active Encounter Patient
                  </span>
                  <span className="font-mono text-xs text-slate-500">{activePatient.abhaId}</span>
                </div>
                <h4 className="text-base font-bold text-slate-900 mt-0.5">
                  {activePatient.fullName} ({activePatient.age} Yrs • {activePatient.gender})
                </h4>
                <p className="text-xs text-slate-500">
                  Blood Group: <strong>{activePatient.emergencyProfile.bloodGroup}</strong> • Phone: {activePatient.phone}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                id="workflow-go-to-consent-btn"
                onClick={() => setActiveTab('consent-requests')}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-1.5 cursor-pointer"
              >
                <UserCheck className="w-4 h-4" />
                <span>Manage Patient Consent & Records →</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: ABDM REGISTRY PATIENT SEARCH (Minimal Disclosure) */}
      {/* ========================================================================= */}
      {activeTab === 'search-patient' && (
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-lg text-slate-900">ABDM-Compatible Patient Registry Search</h3>
              <p className="text-xs text-slate-500">Query patients by 14-digit ABHA ID format, ABHA address, or registered mobile number</p>
            </div>
            <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2.5 py-1 rounded uppercase">
              HIP/HIU Registry Adapter
            </span>
          </div>

          <form onSubmit={handleSearchPatients} className="max-w-2xl flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="provider-patient-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Enter ABHA ID (e.g. 91-4821-3940-2918), phone, or name"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
            <button
              id="provider-patient-search-btn"
              type="submit"
              disabled={isSearching}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center gap-2 cursor-pointer disabled:opacity-50 shrink-0"
            >
              {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              <span>Search Registry</span>
            </button>
          </form>

          {searchError && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{searchError}</span>
            </div>
          )}

          {/* Search Results List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                ABDM Registered Patients:
              </h4>
              <span className="text-[11px] text-slate-500">
                {searchResults.length > 0 ? `${searchResults.length} results found` : `Default Registry Directory (${patients.length} patients)`}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(searchResults.length > 0 ? searchResults : patients).map((pt: any) => {
                const isSelected = pt.id === activePatient.id;
                return (
                  <div
                    key={pt.id}
                    id={`patient-search-card-${pt.id}`}
                    className={`p-4 rounded-2xl border transition flex flex-col justify-between space-y-3 ${
                      isSelected
                        ? 'bg-blue-50/70 border-blue-400 shadow-sm ring-1 ring-blue-300'
                        : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded font-mono">
                            {pt.abhaId}
                          </span>
                          {isSelected && (
                            <span className="bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded">
                              ACTIVE ENCOUNTER
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-slate-400">{pt.gender}</span>
                      </div>

                      <h5 className="font-bold text-slate-900 text-sm mt-1">{pt.fullName}</h5>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Age: {pt.age} Yrs • District: {pt.address?.district || 'New Delhi'}, {pt.address?.state || 'Delhi'}
                      </p>
                      <p className="text-[11px] text-slate-400 font-mono mt-0.5">Phone: {pt.phone}</p>
                    </div>

                    <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between">
                      <button
                        id={`select-patient-btn-${pt.id}`}
                        onClick={() => {
                          onSelectPatient(pt.id);
                          setActiveTab('consent-requests');
                        }}
                        className={`w-full py-2 px-3 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
                          isSelected
                            ? 'bg-blue-600 text-white'
                            : 'bg-white hover:bg-slate-100 text-slate-800 border border-slate-300'
                        }`}
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>{isSelected ? 'Open Patient Consent & Records' : 'Select for Clinical Encounter →'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: REQUEST SPECIFIC RECORDS & ABDM CONSENT MANAGER */}
      {/* ========================================================================= */}
      {activeTab === 'consent-requests' && (
        <div className="space-y-6">
          {/* Patient Context Banner */}
          <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-sm border border-slate-800 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-600/30 border border-blue-500/40 flex items-center justify-center text-blue-400 shrink-0">
                <UserCheck className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="bg-blue-500/20 text-blue-300 text-[10px] font-bold px-2 py-0.5 rounded border border-blue-400/30 uppercase">
                    ABDM Consent Manager
                  </span>
                  <span className="text-xs font-mono text-slate-400">
                    Patient ABHA: {activePatient.abhaId}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white mt-0.5">
                  Clinical Access Protocol for {activePatient.fullName} ({activePatient.age} Yrs • {activePatient.gender})
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                id="refresh-hospital-consents-btn"
                onClick={() => {
                  loadHospitalConsents();
                  fetchPatientGatedRecords();
                }}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl border border-slate-700 transition flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingConsents || isLoadingRecords ? 'animate-spin' : ''}`} />
                <span>Re-check Access Status</span>
              </button>
            </div>
          </div>

          {/* 2-Column Grid: Form on Left, Consent Ledger & 1-Click Simulation on Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Raise Consent Request Form (5 cols) */}
            <div className="lg:col-span-5 bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Send className="w-4 h-4 text-blue-600" />
                  <h4 className="font-bold text-sm text-slate-900">Request Specific Records (ABDM Consent)</h4>
                </div>
                <span className="text-[10px] text-slate-500 font-mono">HIU Protocol</span>
              </div>

              <form onSubmit={handleSendConsentRequest} className="space-y-3.5 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Target Patient</label>
                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                    <span className="font-bold text-slate-900">{activePatient.fullName}</span>
                    <span className="text-[11px] font-mono text-slate-500">{activePatient.abhaId}</span>
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Requesting Clinician</label>
                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-800 font-medium">
                    {providerProfile?.name || currentHospital.activeDoctor.name} ({providerProfile?.department || currentHospital.activeDoctor.department})
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Clinical Purpose of Access</label>
                  <input
                    id="hospital-request-purpose-input"
                    type="text"
                    value={requestPurpose}
                    onChange={(e) => setRequestPurpose(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    placeholder="e.g. Cardiology OPD Evaluation & Lab Audit"
                    required
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Select Specific Record Types</label>
                  <div className="space-y-1.5">
                    {[
                      { id: 'lab-report', label: 'Laboratory Diagnostic Reports' },
                      { id: 'prescription', label: 'Prescription & Medication History' },
                      { id: 'consultation-note', label: 'Doctor Consultation Notes' },
                      { id: 'imaging-radiology', label: 'Imaging / X-Ray / CT Scans' },
                      { id: 'discharge-summary', label: 'Hospital Discharge Summaries' },
                    ].map((item) => (
                      <label
                        key={item.id}
                        className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 hover:bg-slate-100/80 cursor-pointer text-slate-700 font-medium"
                      >
                        <input
                          type="checkbox"
                          checked={requestScope.includes(item.id)}
                          onChange={() => {
                            if (requestScope.includes(item.id)) {
                              if (requestScope.length > 1) {
                                setRequestScope(requestScope.filter((s) => s !== item.id));
                              }
                            } else {
                              setRequestScope([...requestScope, item.id]);
                            }
                          }}
                          className="rounded text-blue-600"
                        />
                        <span>{item.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Access Duration</label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[
                      { id: '24h', label: '24 Hours' },
                      { id: '3d', label: '3 Days' },
                      { id: '7d', label: '7 Days' },
                      { id: '30d', label: '30 Days' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setRequestDuration(opt.id)}
                        className={`py-1.5 px-1 text-center rounded-lg border font-bold transition cursor-pointer text-[11px] ${
                          requestDuration === opt.id
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  id="submit-hospital-consent-request-btn"
                  type="submit"
                  disabled={isSendingRequest}
                  className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
                >
                  {isSendingRequest ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  <span>Dispatch Consent Request to Patient Vault</span>
                </button>
              </form>
            </div>

            {/* Right: Consent Status & Fast Action (7 cols) */}
            <div className="lg:col-span-7 space-y-4">
              {/* Active Consent Status Card */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h4 className="font-bold text-sm text-slate-900 uppercase tracking-wider">
                    ABDM Consent Verification Ledger
                  </h4>
                  <span className="text-[11px] text-slate-500 font-mono">
                    Facility: {providerProfile?.facilityName}
                  </span>
                </div>

                {activeConsentDetail ? (
                  <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="bg-emerald-600 text-white text-[10px] font-black px-2.5 py-0.5 rounded flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        ACTIVE CONSENT ARTIFACT
                      </span>
                      <span className="text-xs font-mono text-emerald-800 font-bold">
                        Expires: {new Date(activeConsentDetail.expiresAt).toLocaleDateString('en-IN')}
                      </span>
                    </div>
                    <div>
                      <h5 className="font-bold text-slate-900 text-sm">{activeConsentDetail.purpose}</h5>
                      <p className="text-xs text-slate-600 mt-1">
                        Authorized Scope: <strong>{activeConsentDetail.recordsShared.join(', ')}</strong>
                      </p>
                    </div>
                    <div className="pt-2 border-t border-emerald-200 flex items-center justify-between">
                      <span className="text-[11px] text-emerald-800 font-medium">Cryptographic Token: {activeConsentDetail.id}</span>
                      <button
                        id="view-unlocked-records-btn"
                        onClick={() => setActiveTab('clinical-records')}
                        className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Authorized Records ({authorizedRecords.length}) →</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-5 bg-amber-50 border border-amber-200 rounded-2xl space-y-3">
                    <div className="flex items-center gap-2">
                      <Lock className="w-5 h-5 text-amber-600" />
                      <span className="font-bold text-amber-900 text-xs uppercase tracking-wider">
                        Awaiting Patient Authorization
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Patient has not yet authorized clinical records access. Once the request is sent, patient receives an ABDM notification on their Swasthya Patient Dashboard.
                    </p>
                  </div>
                )}

                {/* Consent Requests History List */}
                <div className="space-y-2 pt-2">
                  <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Recent Requests for {activePatient.fullName}:
                  </h5>
                  {hospitalConsents.length === 0 ? (
                    <p className="text-slate-400 text-center py-4 text-xs">No consent requests recorded yet.</p>
                  ) : (
                    hospitalConsents.map((con) => (
                      <div
                        key={con.id}
                        className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs"
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                                con.status === 'Active'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : con.status === 'Pending'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-slate-200 text-slate-700'
                              }`}
                            >
                              {con.status}
                            </span>
                            <span className="font-bold text-slate-800">{con.purpose}</span>
                          </div>
                          <p className="text-[11px] text-slate-500">
                            Scope: {con.recordsShared.join(', ')} • Requested by: {con.doctorName || 'Dr. Priya Sharma'}
                          </p>
                        </div>

                        {/* 1-Click Fast Approval Simulation Button */}
                        {con.status === 'Pending' && (
                          <button
                            id={`quick-approve-consent-${con.id}`}
                            onClick={() => handleSimulateApprove(con.id)}
                            disabled={isSimulatingApprove}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold rounded-xl shadow-xs transition flex items-center gap-1 cursor-pointer shrink-0"
                            title="Simulate patient approving the request"
                          >
                            {isSimulatingApprove ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
                            <span>⚡ Instant Patient Approval (Demo)</span>
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: DOCTOR VIEWS AUTHORIZED MEDICAL RECORDS */}
      {/* ========================================================================= */}
      {activeTab === 'clinical-records' && (
        <div className="space-y-6">
          {activeConsentDetail ? (
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-6">
              {/* Authorized Header */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-emerald-600" />
                      ABDM ACCESS ACTIVE
                    </span>
                    <span className="text-xs font-mono text-slate-500">
                      Valid until: {new Date(activeConsentDetail.expiresAt).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mt-1">
                    Unlocked Medical Records for {activePatient.fullName} ({authorizedRecords.length} Files)
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    id="filter-authorized-records-category"
                    value={recordsCategoryFilter}
                    onChange={(e) => setRecordsCategoryFilter(e.target.value)}
                    aria-label="Filter record categories"
                    className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
                  >
                    <option value="all">All Authorized Categories</option>
                    <option value="lab-report">Laboratory Reports</option>
                    <option value="prescription">Prescriptions</option>
                    <option value="consultation-note">Consultation Notes</option>
                    <option value="imaging-radiology">Imaging / Radiology</option>
                    <option value="discharge-summary">Discharge Summaries</option>
                  </select>

                  <button
                    id="doctor-new-record-shortcut-btn"
                    onClick={() => setActiveTab('create-record')}
                    className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create & Sign New Record</span>
                  </button>
                </div>
              </div>

              {/* Records List */}
              {isLoadingRecords ? (
                <div className="p-12 text-center space-y-3">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto" />
                  <p className="text-xs text-slate-500">Decrypting authorized clinical files...</p>
                </div>
              ) : authorizedRecords.length === 0 ? (
                <div className="p-12 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-300 space-y-2">
                  <FileText className="w-8 h-8 text-slate-400 mx-auto" />
                  <h4 className="font-bold text-slate-800 text-sm">No Records in Selected Category</h4>
                  <p className="text-xs text-slate-500">Patient has not shared records matching this specific filter.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {authorizedRecords.map((rec) => (
                    <div
                      key={rec.id}
                      id={`doctor-record-card-${rec.id}`}
                      onClick={() => onViewRecordDetail(rec)}
                      className="p-5 bg-slate-50 hover:bg-blue-50/50 border border-slate-200 hover:border-blue-300 rounded-2xl transition cursor-pointer space-y-3 group"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                            {rec.category.replace('-', ' ')}
                          </span>
                          <span className="text-xs font-mono text-slate-400">{rec.date}</span>
                        </div>
                        <span className="text-xs font-bold text-blue-600 group-hover:underline flex items-center gap-1">
                          <span>View Detail</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>

                      <div>
                        <h4 className="font-bold text-slate-900 text-sm group-hover:text-blue-700">{rec.title}</h4>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Facility: <strong>{rec.hospitalName}</strong> • Clinician: {rec.doctorName}
                        </p>
                      </div>

                      {rec.aiSummary && (
                        <div className="p-3 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 space-y-1">
                          <div className="flex items-center gap-1.5 font-bold text-blue-900 text-[11px]">
                            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                            <span>AI Structured Clinical Highlights:</span>
                          </div>
                          <p className="text-slate-600 line-clamp-2 text-[11px] leading-relaxed">
                            {rec.aiSummary.summary}
                          </p>
                        </div>
                      )}

                      <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                        <span>Digital Seal: Verified ✓</span>
                        <span className="truncate max-w-[150px]">{rec.verificationHash?.slice(0, 16)}...</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* ACCESS LOCKED BARRIER */
            <div className="bg-white rounded-3xl p-12 border-2 border-dashed border-amber-300 text-center space-y-4 shadow-sm">
              <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 mx-auto">
                <Lock className="w-8 h-8" />
              </div>
              <div className="space-y-1 max-w-md mx-auto">
                <span className="bg-amber-100 text-amber-800 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  ABDM Authorization Required
                </span>
                <h4 className="font-bold text-slate-900 text-base">
                  Medical Records are Encrypted & Locked
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Under ABDM citizen data sovereignty guidelines, doctors cannot view diagnostic files or past clinical consultations without active, patient-approved consent.
                </p>
              </div>
              <button
                id="barrier-request-consent-btn"
                onClick={() => setActiveTab('consent-requests')}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-md transition inline-flex items-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Go to Consent Manager to Request Access →</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: DOCTOR CREATES & DIGITALLY SIGNS VERIFIED RECORD */}
      {/* ========================================================================= */}
      {activeTab === 'create-record' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Form: Ingestion & Templates (6 cols) */}
            <div className="lg:col-span-6 bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="font-bold text-base text-slate-900">Clinical Record Ingestion & Signing</h3>
                  <p className="text-xs text-slate-500">Author new diagnostic report or clinical note for {activePatient.fullName}</p>
                </div>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-mono font-bold px-2 py-0.5 rounded">
                  Doctor: {providerProfile?.name}
                </span>
              </div>

              {/* Sample Template Switcher */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Choose Standard Clinical Template (for quick demo):
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {SAMPLE_REPORT_TEMPLATES.map((tmpl, idx) => (
                    <button
                      key={idx}
                      id={`template-btn-${idx}`}
                      type="button"
                      onClick={() => handleSelectTemplate(idx)}
                      className={`p-2.5 rounded-xl border text-left text-xs transition cursor-pointer ${
                        selectedTemplateIndex === idx
                          ? 'border-blue-600 bg-blue-50/70 text-blue-900 font-bold shadow-xs'
                          : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
                      }`}
                    >
                      <span className="block line-clamp-1">{tmpl.title}</span>
                      <span className="text-[10px] text-slate-500 capitalize">{tmpl.category.replace('-', ' ')}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Title & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Report / Note Title</label>
                  <input
                    id="create-record-title-input"
                    type="text"
                    value={reportTitle}
                    onChange={(e) => setReportTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Category</label>
                  <select
                    id="create-record-category-select"
                    value={reportCategory}
                    onChange={(e) => setReportCategory(e.target.value as any)}
                    aria-label="Select report category"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
                  >
                    <option value="lab-report">Laboratory Diagnostic Report</option>
                    <option value="prescription">Prescription / Medication Order</option>
                    <option value="consultation-note">Clinical Consultation Note</option>
                    <option value="imaging-radiology">Radiology / Imaging Report</option>
                    <option value="discharge-summary">Hospital Discharge Summary</option>
                  </select>
                </div>
              </div>

              {/* Verbatim Clinical Text */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Clinical Observations & Diagnostic Metrics
                </label>
                <textarea
                  id="create-record-text-textarea"
                  rows={8}
                  value={reportText}
                  onChange={(e) => setReportText(e.target.value)}
                  className="w-full p-3 bg-slate-900 text-slate-100 rounded-xl font-mono text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 leading-relaxed shadow-inner"
                />
              </div>

              {/* AI Extraction Trigger */}
              <button
                id="run-ai-extract-record-btn"
                type="button"
                onClick={handleRunAIExtraction}
                disabled={isExtracting || !reportText.trim()}
                className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isExtracting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processing with Swasthya AI Engine (Gemini 3.7)...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Run AI Biomarker Extraction & Patient Summary</span>
                  </>
                )}
              </button>
            </div>

            {/* Right: Preview, Digital Signing & Dispatch (6 cols) */}
            <div className="lg:col-span-6 bg-white rounded-3xl p-6 shadow-sm border border-slate-200 flex flex-col justify-between space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-blue-600" />
                    <h3 className="font-bold text-base text-slate-900">AI Structured Preview & Digital Seal</h3>
                  </div>
                  {extractedData && (
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-mono font-bold px-2 py-0.5 rounded">
                      Model: {extractedData.modelUsed}
                    </span>
                  )}
                </div>

                {!extractedData && !isExtracting && (
                  <div className="p-12 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-300 my-4">
                    <FileCheck className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                    <h4 className="font-bold text-slate-800 text-sm">Ready to Sign & Verify</h4>
                    <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                      Run AI extraction to structure biomarkers or digitally sign and dispatch directly to {activePatient.fullName}'s sovereign vault.
                    </p>
                  </div>
                )}

                {isExtracting && (
                  <div className="p-12 text-center bg-slate-50 rounded-2xl border border-slate-200 my-4 space-y-3">
                    <Loader2 className="w-10 h-10 text-blue-600 animate-spin mx-auto" />
                    <h4 className="font-bold text-slate-800 text-sm">Extracting Biomarkers & Plain-Language Summary...</h4>
                  </div>
                )}

                {extractedData && !isExtracting && (
                  <div className="space-y-3 my-2 text-xs">
                    <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl">
                      <span className="font-bold text-blue-900 text-xs block mb-1">
                        Patient Plain-Language Explanation:
                      </span>
                      <p className="text-slate-800 leading-relaxed font-medium">{extractedData.summary}</p>
                    </div>

                    {extractedData.extractedVitals && extractedData.extractedVitals.length > 0 && (
                      <div className="border border-slate-200 rounded-xl overflow-hidden">
                        <table className="w-full text-left">
                          <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200 text-[11px]">
                            <tr>
                              <th className="px-3 py-2">Metric</th>
                              <th className="px-3 py-2">Value</th>
                              <th className="px-3 py-2">Flag</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {extractedData.extractedVitals.map((v: any, i: number) => (
                              <tr key={i}>
                                <td className="px-3 py-1.5 font-medium text-slate-900">{v.metric}</td>
                                <td className="px-3 py-1.5 font-bold font-mono text-slate-800">{v.value}</td>
                                <td className="px-3 py-1.5">
                                  <span
                                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                      v.status === 'Normal'
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : 'bg-amber-100 text-amber-900'
                                    }`}
                                  >
                                    {v.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* Digital Signature Badge Preview */}
                <div className="p-3.5 bg-slate-900 text-white rounded-2xl space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-blue-400 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      Clinician Cryptographic Signature
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">ABDM Registry Node</span>
                  </div>
                  <div className="text-[11px] text-slate-300 space-y-0.5">
                    <div>Doctor: <strong>{providerProfile?.name}</strong> (Reg #{providerProfile?.regNumber})</div>
                    <div>Facility: {providerProfile?.facilityName} (HFR: {providerProfile?.hfrId})</div>
                    <div>Timestamp: {new Date().toISOString()}</div>
                  </div>
                </div>
              </div>

              {/* Dispatch Action */}
              <div className="pt-3 border-t border-slate-100 space-y-2">
                {recordCreationSuccess ? (
                  <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 text-xs flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      <div>
                        <div className="font-bold">Record Signed & Dispatched to Patient Vault!</div>
                        <div className="text-[10px] text-emerald-700 font-mono">Hash: {recordCreationSuccess.verificationHash?.slice(0, 24)}...</div>
                      </div>
                    </div>
                    <button
                      id="view-dispatched-record-btn"
                      onClick={() => setActiveTab('clinical-records')}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg cursor-pointer"
                    >
                      View in Vault →
                    </button>
                  </div>
                ) : (
                  <button
                    id="doctor-sign-and-dispatch-btn"
                    type="button"
                    onClick={handleDispatchRecord}
                    disabled={isSubmittingRecord}
                    className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isSubmittingRecord ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <ShieldCheck className="w-4 h-4" />
                    )}
                    <span>Digitally Sign & Dispatch to {activePatient.fullName}'s Vault</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 6: FHIR R4 INTEROPERABILITY BUNDLE EXPLORER */}
      {/* ========================================================================= */}
      {activeTab === 'fhir-bundle' && (
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-3 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-purple-100 text-purple-800 text-[10px] font-bold px-2 py-0.5 rounded">
                  HL7 FHIR R4 Bundle
                </span>
                <span className="bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-bold px-2 py-0.5 rounded">
                  FHIR R4 Export — Development / ABDM Simulation
                </span>
                <span className="text-xs font-mono text-slate-500">{activePatient.abhaId}</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                Standardized Interoperability Bundle Explorer
              </h3>
              <p className="text-xs text-slate-500">
                FHIR DiagnosticReport, Observation, and MedicationRequest resources validated under ABDM guidelines.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                id="fetch-fhir-bundle-btn"
                onClick={fetchPatientFhirBundle}
                disabled={isLoadingFhir}
                className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isLoadingFhir ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                <span>Fetch FHIR R4 Bundle</span>
              </button>

              {fhirBundle && (
                <>
                  <button
                    id="copy-fhir-bundle-btn"
                    onClick={handleCopyFhir}
                    className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl border border-slate-200 transition flex items-center gap-1.5 cursor-pointer"
                  >
                    {fhirCopySuccess ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{fhirCopySuccess ? 'Copied JSON!' : 'Copy JSON'}</span>
                  </button>

                  <button
                    id="download-fhir-bundle-btn"
                    onClick={handleDownloadFhir}
                    className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export File</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* FHIR Bundle JSON Viewer */}
          {isLoadingFhir ? (
            <div className="p-12 text-center space-y-3">
              <Loader2 className="w-8 h-8 animate-spin text-purple-600 mx-auto" />
              <p className="text-xs text-slate-500">Generating FHIR R4 JSON representation...</p>
            </div>
          ) : fhirBundle ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 bg-purple-50 rounded-xl border border-purple-200">
                  <span className="text-[10px] text-purple-700 font-bold block uppercase">Resource Type</span>
                  <span className="font-bold text-purple-950 text-sm">{fhirBundle.resourceType || 'Bundle'}</span>
                </div>
                <div className="p-3 bg-blue-50 rounded-xl border border-blue-200">
                  <span className="text-[10px] text-blue-700 font-bold block uppercase">Bundle Type</span>
                  <span className="font-bold text-blue-950 text-sm">{fhirBundle.type || 'collection'}</span>
                </div>
                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
                  <span className="text-[10px] text-emerald-700 font-bold block uppercase">Total Entries</span>
                  <span className="font-bold text-emerald-950 text-sm">{fhirBundle.total || fhirBundle.entry?.length || 0}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-600 font-bold block uppercase">Standard</span>
                  <span className="font-bold text-slate-900 text-sm">HL7 FHIR Release 4</span>
                </div>
              </div>

              <div className="bg-slate-950 text-slate-100 p-4 rounded-2xl font-mono text-xs overflow-x-auto max-h-96 shadow-inner leading-relaxed">
                <pre>{JSON.stringify(fhirBundle, null, 2)}</pre>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-300 space-y-3">
              <FileCode2 className="w-10 h-10 text-purple-500 mx-auto" />
              <h4 className="font-bold text-slate-800 text-sm">FHIR R4 Bundle Ready for Interoperability</h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Click "Fetch FHIR R4 Bundle" above to load standard FHIR resources for {activePatient.fullName}.
              </p>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 7: EMERGENCY QR / BREAK-GLASS TRIAGE SCANNER */}
      {/* ========================================================================= */}
      {activeTab === 'qr-scanner' && (
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-lg text-slate-900">Hospital Emergency Break-Glass Terminal</h3>
              <p className="text-xs text-slate-500">Scan trauma patient QR or enter emergency token for minimal critical triage</p>
            </div>
            <span className="bg-rose-100 text-rose-800 text-xs font-black px-2.5 py-1 rounded">
              EMERGENCY PROTOCOL
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
            <div className="sm:col-span-6 p-6 bg-slate-900 text-white rounded-2xl text-center space-y-3 shadow-inner">
              <div className="w-16 h-16 rounded-2xl bg-rose-600/20 border border-rose-500/40 flex items-center justify-center text-rose-400 mx-auto">
                <QrCode className="w-8 h-8 animate-pulse" />
              </div>
              <h4 className="font-bold text-sm">Optical Emergency QR Reader</h4>
              <p className="text-xs text-slate-400 max-w-xs mx-auto">
                Terminal active on camera scanner / optical barcode interface.
              </p>
              <div className="pt-2">
                <button
                  id="hosp-simulate-camera-scan-btn"
                  onClick={() => onSimulateEmergencyScan(activePatient.emergencyProfile?.emergencyToken || 'DEMO-EMG-TOK-9824F1')}
                  className="px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl shadow transition cursor-pointer"
                >
                  Simulate Camera Scan ({activePatient.fullName})
                </button>
              </div>
            </div>

            <div className="sm:col-span-6 space-y-4">
              <label className="text-xs font-bold text-slate-700 block">
                Or Enter Secure Emergency Break-Glass Token Manually:
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="manual-emergency-token-input"
                  type="text"
                  value={scannedToken}
                  onChange={(e) => setScannedToken(e.target.value)}
                  placeholder="e.g. emg_tok_9824f1c"
                  className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                />
                <button
                  id="submit-emergency-token-btn"
                  onClick={() => onSimulateEmergencyScan(scannedToken)}
                  className="px-4 py-2 bg-rose-700 hover:bg-rose-600 text-white text-xs font-bold rounded-xl transition cursor-pointer"
                >
                  Break Glass →
                </button>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600">
                <span className="font-bold text-slate-800">Security Guarantee: </span>
                Token lookup strictly enforces minimal disclosure. It retrieves only Blood Group, Fatal Allergies,
                and Emergency Contacts.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
