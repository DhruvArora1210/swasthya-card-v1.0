import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { GuidedDemoBar } from './components/GuidedDemoBar';
import { PatientDashboard } from './components/PatientDashboard';
import { EmergencyCardModal } from './components/EmergencyCardModal';
import { EmergencyScanView } from './components/EmergencyScanView';
import { MedicalRecordDetailModal } from './components/MedicalRecordDetailModal';
import { ConsentAuditModal } from './components/ConsentAuditModal';
import { HospitalDashboard } from './components/HospitalDashboard';
import { SchemeEligibilityView } from './components/SchemeEligibilityView';
import { HealthAlertsView } from './components/HealthAlertsView';
import { MedicineLocatorView } from './components/MedicineLocatorView';
import { HealthResearchView } from './components/HealthResearchView';
import { AuthModal } from './components/AuthModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthService } from './services/authService';
import {
  MOCK_PATIENTS,
  MOCK_HOSPITALS,
  INITIAL_MEDICAL_RECORDS,
  MOCK_SCHEMES,
  MOCK_HEALTH_ALERTS,
  MOCK_EMERGENCY_LOGS,
  MOCK_CONSENTS,
} from './data/mockData';
import {
  RoleView,
  LanguageCode,
  Patient,
  Hospital,
  MedicalRecord,
  EmergencyAccessLog,
  ConsentRecord,
  UserAccount,
} from './types';
import { evaluatePatientSchemeEligibility } from './services/schemeEngine';
import { ShieldCheck, HeartPulse, Info, HelpCircle, Loader2 } from 'lucide-react';

export default function App() {
  // Navigation & Role State
  const [currentRole, setCurrentRole] = useState<RoleView>('patient');
  const [demoStep, setDemoStep] = useState<number>(1);
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [activeEmergencyToken, setActiveEmergencyToken] = useState<string | undefined>(undefined);

  // Authentication State
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [activePatient, setActivePatient] = useState<Patient>(MOCK_PATIENTS[0]);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  const [isInitialAuthLoading, setIsInitialAuthLoading] = useState<boolean>(true);

  // Directory & Hospitals
  const [patientsList, setPatientsList] = useState<Patient[]>(MOCK_PATIENTS);
  const [hospitals, setHospitals] = useState<Hospital[]>(MOCK_HOSPITALS);
  const [currentHospitalId, setCurrentHospitalId] = useState<string>(MOCK_HOSPITALS[0].id);

  // Dynamic Patient-Isolated Data Stores
  const [records, setRecords] = useState<MedicalRecord[]>(INITIAL_MEDICAL_RECORDS);
  const [emergencyLogs, setEmergencyLogs] = useState<EmergencyAccessLog[]>(MOCK_EMERGENCY_LOGS);
  const [consents, setConsents] = useState<ConsentRecord[]>(MOCK_CONSENTS);

  // Modal Dialog States
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState<boolean>(false);
  const [isAuditModalOpen, setIsAuditModalOpen] = useState<boolean>(false);
  const [selectedRecord, setSelectedRecord] = useState<MedicalRecord | null>(null);

  // Load authenticated patient data from server
  const loadAuthenticatedData = useCallback(async () => {
    try {
      const [fetchedRecords, fetchedConsents, fetchedLogs] = await Promise.allSettled([
        AuthService.getMedicalRecords(),
        AuthService.getConsents(),
        AuthService.getAuditLogs(),
      ]);

      if (fetchedRecords.status === 'fulfilled' && fetchedRecords.value.length > 0) {
        setRecords(fetchedRecords.value);
      }
      if (fetchedConsents.status === 'fulfilled' && fetchedConsents.value.length > 0) {
        setConsents(fetchedConsents.value);
      }
      if (fetchedLogs.status === 'fulfilled' && fetchedLogs.value.length > 0) {
        setEmergencyLogs(fetchedLogs.value);
      }
    } catch (e) {
      console.warn('Error loading patient isolated data from server:', e);
    }
  }, []);

  // Initialize Auth Session on startup
  useEffect(() => {
    const initAuth = async () => {
      setIsInitialAuthLoading(true);
      try {
        // 1. Check if valid token exists in storage
        const me = await AuthService.getMe();
        if (me && me.patient && me.user) {
          setCurrentUser(me.user);
          setActivePatient(me.patient);
          await loadAuthenticatedData();
          return;
        }

        // 2. If no active session, auto-authenticate with default seed account (Ramesh Kumar Sharma)
        const loginRes = await AuthService.login('9810123456', 'Password@123');
        if (loginRes.patient && loginRes.user) {
          setCurrentUser(loginRes.user);
          setActivePatient(loginRes.patient);
          await loadAuthenticatedData();
        }
      } catch (err) {
        console.warn('Auto auth login failed, falling back to local seed state:', err);
        setCurrentUser({
          id: 'usr_init_001',
          fullName: MOCK_PATIENTS[0].fullName,
          phone: MOCK_PATIENTS[0].phone,
          email: 'ramesh.sharma@example.com',
          createdAt: new Date().toISOString(),
        });
        setActivePatient(MOCK_PATIENTS[0]);
      } finally {
        setIsInitialAuthLoading(false);
      }
    };

    initAuth();
  }, [loadAuthenticatedData]);

  // Check URL pathname for direct emergency break-glass link (/emergency/:token)
  useEffect(() => {
    const handleLocationChange = () => {
      const pathname = window.location.pathname;
      if (pathname.startsWith('/emergency/')) {
        const urlToken = pathname.replace('/emergency/', '').trim();
        if (urlToken) {
          setActiveEmergencyToken(urlToken);
          setCurrentRole('emergency-responder');
        }
      }
    };

    handleLocationChange();
    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  const currentHospital = useMemo(
    () => hospitals.find((h) => h.id === currentHospitalId) || hospitals[0],
    [hospitals, currentHospitalId]
  );

  // Filter records strictly belonging to active authenticated patient
  const activePatientRecords = useMemo(
    () => records.filter((r) => r.patientId === activePatient.id),
    [records, activePatient.id]
  );

  // Deterministic scheme eligibility results for active patient
  const schemeResults = useMemo(
    () => evaluatePatientSchemeEligibility(activePatient, MOCK_SCHEMES),
    [activePatient]
  );

  // Handlers
  const handleAuthSuccess = async (user: UserAccount, patient: Patient) => {
    setCurrentUser(user);
    setActivePatient(patient);
    setIsAuthModalOpen(false);
    await loadAuthenticatedData();
  };

  const handleLogout = async () => {
    await AuthService.logout();
    setCurrentUser(null);
    setAuthModalMode('login');
    setIsAuthModalOpen(true);
  };

  const handleAddMedicalRecord = async (newRecord: MedicalRecord) => {
    try {
      const savedRecord = await AuthService.addMedicalRecord(newRecord);
      setRecords((prev) => [savedRecord, ...prev]);
    } catch (e) {
      console.warn('Server record creation fallback to local state:', e);
      setRecords((prev) => [newRecord, ...prev]);
    }
  };

  const handleSimulateEmergencyScan = (token: string) => {
    setActiveEmergencyToken(token);
    try {
      window.history.pushState({}, '', `/emergency/${token}`);
    } catch (_) {}
    setCurrentRole('emergency-responder');
  };

  const handleReturnToDashboard = () => {
    try {
      window.history.pushState({}, '', '/');
    } catch (_) {}
    setCurrentRole('patient');
  };

  const handleRevokeConsent = async (consentId: string) => {
    try {
      await AuthService.revokeConsent(consentId);
    } catch (e) {
      console.warn('Server revoke error:', e);
    }
    setConsents((prev) =>
      prev.map((c) => (c.id === consentId ? { ...c, status: 'Revoked' as const } : c))
    );
  };

  if (isInitialAuthLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-xl animate-pulse">
          <HeartPulse className="w-7 h-7" />
        </div>
        <div className="text-center space-y-1">
          <h2 className="text-base font-bold uppercase tracking-wider text-slate-200">
            Swasthya Card
          </h2>
          <p className="text-xs text-slate-400">
            Verifying cryptographic credentials and loading sovereign health vault...
          </p>
        </div>
        <Loader2 className="w-5 h-5 text-emerald-400 animate-spin" />
      </div>
    );
  }

  return (
    <div id="swasthya-card-app-root" className="min-h-screen bg-slate-100/70 text-slate-800 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* 1. GUIDED DEMO CONTROLLER RIBBON */}
      <GuidedDemoBar
        currentStep={demoStep}
        onSetStep={setDemoStep}
        onNavigateRole={(role) => {
          setIsEmergencyModalOpen(false);
          setIsAuditModalOpen(false);
          if (role !== 'emergency-responder') {
            try {
              window.history.pushState({}, '', '/');
            } catch (_) {}
          }
          setCurrentRole(role);
        }}
        onOpenEmergencyModal={() => setIsEmergencyModalOpen(true)}
      />

      {/* 2. ROLE-BASED NAVIGATION HEADER */}
      <Header
        currentRole={currentRole}
        onSelectRole={(role) => {
          setIsEmergencyModalOpen(false);
          setIsAuditModalOpen(false);
          if (role !== 'emergency-responder') {
            try {
              window.history.pushState({}, '', '/');
            } catch (_) {}
          }
          setCurrentRole(role);
        }}
        activePatient={activePatient}
        currentUser={currentUser}
        onOpenAuthModal={(mode) => {
          setAuthModalMode(mode || 'login');
          setIsAuthModalOpen(true);
        }}
        onLogout={handleLogout}
        language={language}
        onToggleLanguage={() => setLanguage((l) => (l === 'en' ? 'hi' : 'en'))}
        onOpenEmergencyModal={() => setIsEmergencyModalOpen(true)}
        onOpenAuditModal={() => setIsAuditModalOpen(true)}
      />

      {/* 3. MAIN APPLICATION VIEWPORT */}
      <main id="main-content-viewport" className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        <ErrorBoundary
          fallbackTitle="Patient Health Vault Temporarily Unavailable"
          fallbackMessage="An unexpected issue occurred while rendering this view. You can reload the workspace or re-authenticate."
          onReset={() => {
            loadAuthenticatedData();
          }}
        >
          {/* VIEW 1: PATIENT DASHBOARD */}
          {currentRole === 'patient' && (
            <PatientDashboard
              patient={activePatient}
              records={activePatientRecords}
              alerts={MOCK_HEALTH_ALERTS}
              schemeResults={schemeResults}
              language={language}
              isAuthenticated={Boolean(currentUser)}
              onOpenEmergencyModal={() => setIsEmergencyModalOpen(true)}
              onSelectRecord={(rec) => setSelectedRecord(rec)}
              onNavigateToSchemes={() => setCurrentRole('schemes-engine')}
              onNavigateToAlerts={() => setCurrentRole('health-alerts')}
              onNavigateToHospital={() => setCurrentRole('hospital-portal')}
              onNavigateToMedicines={() => setCurrentRole('medicine-locator')}
              onNavigateToIntelligence={() => setCurrentRole('health-intelligence')}
              onOpenAuthModal={(mode) => {
                setAuthModalMode(mode || 'login');
                setIsAuthModalOpen(true);
              }}
              onRetryFetch={loadAuthenticatedData}
            />
          )}

          {/* VIEW 2: EMERGENCY QR / PARAMEDIC BREAK-GLASS VIEW */}
          {currentRole === 'emergency-responder' && (
            <EmergencyScanView
              token={activeEmergencyToken || activePatient?.emergencyProfile?.emergencyToken || 'DEMO-EMG-TOK-9824F1'}
              patient={activePatient}
              onReturnToDashboard={handleReturnToDashboard}
            />
          )}

          {/* VIEW 3: HOSPITAL DASHBOARD */}
          {currentRole === 'hospital-portal' && (
            <HospitalDashboard
              hospitals={hospitals}
              currentHospital={currentHospital}
              onSelectHospital={setCurrentHospitalId}
              patients={patientsList}
              activePatient={activePatient}
              onSelectPatient={(pId) => {
                const found = patientsList.find((p) => p.id === pId);
                if (found) setActivePatient(found);
              }}
              onAddMedicalRecord={handleAddMedicalRecord}
              onSimulateEmergencyScan={handleSimulateEmergencyScan}
              onViewRecordDetail={(rec) => setSelectedRecord(rec)}
            />
          )}

          {/* VIEW 4: GOVERNMENT SCHEME ELIGIBILITY */}
          {currentRole === 'schemes-engine' && (
            <SchemeEligibilityView
              patient={activePatient}
              schemes={MOCK_SCHEMES}
            />
          )}

          {/* VIEW 5: LOCAL HEALTH ALERTS */}
          {currentRole === 'health-alerts' && (
            <HealthAlertsView
              alerts={MOCK_HEALTH_ALERTS}
              patientPinCode={activePatient?.address?.pinCode || '110001'}
            />
          )}

          {/* VIEW 6: MEDICINE LOCATOR & JAN AUSHADHI PRICE ENGINE */}
          {currentRole === 'medicine-locator' && (
            <MedicineLocatorView
              patient={activePatient}
              language={language}
            />
          )}

          {/* VIEW 7: PRIVACY-PRESERVING HEALTH RESEARCH & GOVERNMENT INTELLIGENCE (STEP 9) */}
          {currentRole === 'health-intelligence' && (
            <HealthResearchView
              onNavigateHome={() => setCurrentRole('patient')}
            />
          )}
        </ErrorBoundary>
      </main>

      {/* 4. MODALS */}
      {/* Patient Authentication Modal (Login / Register) */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        language={language}
        initialMode={authModalMode}
        isDismissible={Boolean(currentUser)}
      />

      {/* Emergency QR Modal */}
      <EmergencyCardModal
        isOpen={isEmergencyModalOpen}
        onClose={() => setIsEmergencyModalOpen(false)}
        patient={activePatient}
        onSimulateBreakGlass={(token) => {
          setIsEmergencyModalOpen(false);
          handleSimulateEmergencyScan(token);
        }}
        onTokenUpdated={(newToken) => {
          setActivePatient((prev) => ({
            ...prev,
            emergencyProfile: {
              ...prev.emergencyProfile,
              emergencyToken: newToken,
            },
          }));
        }}
      />

      {/* Medical Record Detail Modal */}
      <MedicalRecordDetailModal
        record={selectedRecord}
        onClose={() => setSelectedRecord(null)}
      />

      {/* Consent & Audit Trail Modal */}
      <ConsentAuditModal
        isOpen={isAuditModalOpen}
        onClose={() => setIsAuditModalOpen(false)}
        patient={activePatient}
        emergencyLogs={emergencyLogs}
        consents={consents}
        onRevokeConsent={handleRevokeConsent}
      />

      {/* 5. NATIONAL PUBLIC HEALTH COMPLIANCE FOOTER */}
      <footer className="mt-12 bg-white border-t border-slate-200 py-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center text-white font-bold text-xs">
              SC
            </div>
            <div>
              <span className="font-bold text-slate-800 block text-xs">
                Swasthya Card — Digital Health Lifeline
              </span>
              <span className="text-[11px] text-slate-500">
                Adoption & Intelligence layer built on Ayushman Bharat Digital Mission (ABDM)
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[11px]">
            <span className="flex items-center gap-1 text-slate-700">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              ABDM Consent Architecture
            </span>
            <span>•</span>
            <span>Deterministic Rule Engine</span>
            <span>•</span>
            <span>Minimal Emergency Disclosure</span>
            <span>•</span>
            <button
              onClick={() => setIsAuditModalOpen(true)}
              className="text-blue-700 font-bold hover:underline cursor-pointer"
            >
              Access Audit Log
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
