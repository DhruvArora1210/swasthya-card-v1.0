import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  QrCode,
  ShieldCheck,
  Sparkles,
  FileText,
  AlertTriangle,
  HeartPulse,
  Award,
  ChevronRight,
  Send,
  Building2,
  Calendar,
  Activity,
  UserCheck,
  Radio,
  FileCheck2,
  CheckCircle2,
  Phone,
  HelpCircle,
  ExternalLink,
  ShieldAlert,
  Search,
  Filter,
  Loader2,
  Info,
  Lock,
  LogIn,
  UserPlus,
  RefreshCw,
  AlertCircle,
  Pill,
  Download,
  FileCode2,
  Check
} from 'lucide-react';
import {
  Patient,
  MedicalRecord,
  RecordCategory,
  HealthAlert,
  GovernmentScheme,
  SchemeEligibilityResult,
  LanguageCode
} from '../types';
import { askHealthAssistant } from '../services/aiService';
import { AuthService } from '../services/authService';
import { ConsentManagementSection } from './ConsentManagementSection';
import { ResearchConsentCard } from './ResearchConsentCard';

interface PatientDashboardProps {
  patient: Patient | null;
  records: MedicalRecord[];
  alerts: HealthAlert[];
  schemeResults: SchemeEligibilityResult[];
  language: LanguageCode;
  isAuthenticated?: boolean;
  isLoading?: boolean;
  apiError?: string | null;
  onOpenEmergencyModal: () => void;
  onSelectRecord: (record: MedicalRecord) => void;
  onNavigateToSchemes: () => void;
  onNavigateToAlerts: () => void;
  onNavigateToHospital: () => void;
  onNavigateToMedicines?: () => void;
  onNavigateToIntelligence?: () => void;
  onOpenAuthModal?: (mode?: 'login' | 'register') => void;
  onRetryFetch?: () => void;
}

export const PatientDashboard: React.FC<PatientDashboardProps> = ({
  patient,
  records,
  alerts,
  schemeResults,
  language,
  isAuthenticated = true,
  isLoading = false,
  apiError = null,
  onOpenEmergencyModal,
  onSelectRecord,
  onNavigateToSchemes,
  onNavigateToAlerts,
  onNavigateToHospital,
  onNavigateToMedicines,
  onNavigateToIntelligence,
  onOpenAuthModal,
  onRetryFetch,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [isExportingFhir, setIsExportingFhir] = useState(false);
  const [fhirExportSuccess, setFhirExportSuccess] = useState(false);
  const [chatHistory, setChatHistory] = useState<Array<{ sender: 'user' | 'assistant'; text: string }>>([
    {
      sender: 'assistant',
      text:
        language === 'hi'
          ? 'नमस्ते! मैं आपका स्वास्थ्य सहायक हूँ। आप अपनी लैब रिपोर्ट, सरकारी योजनाओं या स्वास्थ्य संबंधी सामान्य जानकारी के बारे में पूछ सकते हैं।'
          : 'Hello! I am your Swasthya Health Assistant. You can ask me to explain medical terms from your reports, clarify lab markers, or explain government health schemes.',
    },
  ]);

  const handleExportFhir = async () => {
    try {
      setIsExportingFhir(true);
      const res = await AuthService.getMyFhirBundle();
      if (res.success && res.bundle) {
        const blob = new Blob([JSON.stringify(res.bundle, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `swasthya_fhir_bundle_${patient?.abhaId || 'patient'}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        setFhirExportSuccess(true);
        setTimeout(() => setFhirExportSuccess(false), 3000);
      }
    } catch (err) {
      console.error('Failed to export FHIR bundle:', err);
    } finally {
      setIsExportingFhir(false);
    }
  };

  const isHindi = language === 'hi';

  // 1. STATE: LOADING SKELETON
  if (isLoading) {
    return (
      <div id="patient-dashboard-loading" className="space-y-6 animate-pulse">
        <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-slate-200 mx-auto flex items-center justify-center text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
          </div>
          <div className="space-y-2">
            <div className="h-5 bg-slate-200 rounded-md w-48 mx-auto" />
            <div className="h-3 bg-slate-100 rounded-md w-72 mx-auto" />
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 h-64 bg-slate-200 rounded-3xl" />
          <div className="lg:col-span-4 h-64 bg-slate-200 rounded-3xl" />
          <div className="lg:col-span-4 h-64 bg-slate-200 rounded-3xl" />
        </div>
      </div>
    );
  }

  // 2. STATE: UNAUTHENTICATED / GUEST USER
  if (!isAuthenticated || !patient) {
    return (
      <div id="patient-dashboard-unauthenticated" className="space-y-6 animate-in fade-in duration-200">
        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white rounded-3xl p-8 sm:p-10 shadow-xl border border-slate-700 relative overflow-hidden text-center max-w-3xl mx-auto my-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center mx-auto text-white shadow-lg mb-5">
            <Lock className="w-8 h-8" />
          </div>

          <div className="space-y-2 max-w-lg mx-auto">
            <span className="bg-emerald-500/20 text-emerald-300 text-xs font-mono font-bold px-3 py-1 rounded-full border border-emerald-400/30 inline-block">
              Sovereign Health Vault Locked
            </span>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              {isHindi ? 'अपने स्वास्थ्य खाते में लॉगिन करें' : 'Sign in to Access Your Health Vault'}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              {isHindi
                ? 'अपने डिजिटल मेडिकल रिकॉर्ड्स, आपातकालीन क्यूआर कोड और एबीएचए पहचान पत्र को सुरक्षित रूप से देखने के लिए अपने पंजीकृत मोबाइल नंबर से प्रवेश करें।'
                : 'Access your encrypted medical records, generate cryptographic Emergency QR Lifelines, manage hospital consents, and evaluate Ayushman Bharat scheme eligibility.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 mt-8">
            <button
              id="patient-login-cta-btn"
              onClick={() => onOpenAuthModal && onOpenAuthModal('login')}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold rounded-xl shadow-lg transition flex items-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>{isHindi ? 'लॉगिन करें (Sign In)' : 'Sign In with Mobile / ABHA'}</span>
            </button>
            <button
              id="patient-register-cta-btn"
              onClick={() => onOpenAuthModal && onOpenAuthModal('register')}
              className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-bold rounded-xl border border-slate-600 transition flex items-center gap-2 cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>{isHindi ? 'नया खाता बनाएं' : 'Create New ABHA Account'}</span>
            </button>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-700/80 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left text-xs text-slate-400">
            <div className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>End-to-end encrypted with ABDM standards</span>
            </div>
            <div className="flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>Emergency QR with zero disclosure of private files</span>
            </div>
            <div className="flex items-start gap-2">
              <Award className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <span>Instant government welfare scheme matching</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. SAFE EXTRACTION OF PATIENT EMERGENCY PROFILE & TOKENS
  const emergencyProfile = patient.emergencyProfile || null;
  const rawEmergencyToken = emergencyProfile?.emergencyToken || '';
  const hasActiveEmergencyToken = Boolean(rawEmergencyToken && rawEmergencyToken.trim().length > 0);
  const emergencyUrl = hasActiveEmergencyToken
    ? `https://swasthya.gov.in/emergency/${rawEmergencyToken}`
    : '';

  const bloodGroupDisplay = emergencyProfile?.bloodGroup || 'O+';
  const chronicConditionsList = emergencyProfile?.chronicConditions || [];
  const criticalAllergiesList = emergencyProfile?.criticalAllergies || [];

  // Safe score factors
  const scoreFactors = patient.scoreFactors || {
    regularMonitoring: 20,
    chronicManagement: 20,
    preventiveVaccination: 20,
    healthRecordCompleteness: 18,
  };
  const healthScore = patient.swasthyaHealthScore ?? 78;

  // Filter records
  const filteredRecords = (records || []).filter((r) => {
    const matchesCategory = selectedCategory === 'all' || r.category === selectedCategory;
    const matchesSearch =
      r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.hospitalName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.doctorName.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Local alert for patient PIN code
  const patientPin = patient.address?.pinCode || '110001';
  const localAlert = (alerts || []).find((a) => a.pinCode === patientPin) || (alerts && alerts[0]);

  // Top eligible schemes count
  const eligibleSchemesCount = (schemeResults || []).filter((s) => s.isEligible).length;

  const handleSendQuestion = async () => {
    if (!aiQuestion.trim() || aiLoading) return;

    const userText = aiQuestion.trim();
    setAiQuestion('');
    setChatHistory((prev) => [...prev, { sender: 'user', text: userText }]);
    setAiLoading(true);

    try {
      const answer = await askHealthAssistant(
        userText,
        {
          name: patient.fullName,
          age: patient.age,
          conditions: chronicConditionsList.map((c) => c.name),
          recentRecords: (records || []).slice(0, 3).map((r) => r.title),
        },
        language
      );

      setChatHistory((prev) => [...prev, { sender: 'assistant', text: answer }]);
    } catch (err) {
      setChatHistory((prev) => [
        ...prev,
        {
          sender: 'assistant',
          text: 'Unable to reach the assistant. Please consult your physician for personalized medical advice.',
        },
      ]);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div id="patient-dashboard-view" className="space-y-6 animate-in fade-in duration-200">
      {/* API ERROR OR RECOVERY BANNER */}
      {apiError && (
        <div
          id="patient-api-error-banner"
          className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs shadow-xs"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-rose-100 flex items-center justify-center text-rose-600 shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-rose-900 block">Cloud Synchronization Notice</span>
              <p className="text-rose-700">{apiError}</p>
            </div>
          </div>
          {onRetryFetch && (
            <button
              onClick={onRetryFetch}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg text-xs transition cursor-pointer shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry Sync</span>
            </button>
          )}
        </div>
      )}

      {/* LOCAL HEALTH SURVEILLANCE BANNER */}
      {localAlert && (
        <div
          id="patient-local-alert-banner"
          className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs shadow-xs"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-600 shrink-0">
              <Radio className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-amber-900 text-sm">
                  {isHindi ? 'स्थानीय स्वास्थ्य अलर्ट (पिन कोड ' : 'Public Health Surveillance Alert (PIN '}
                  {localAlert.pinCode})
                </span>
                <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                  {localAlert.severity} Severity • {localAlert.trend} Trend
                </span>
              </div>
              <p className="text-amber-800 text-xs mt-0.5 font-medium">
                {localAlert.disease}: {localAlert.publicAdvisory}
              </p>
            </div>
          </div>

          <button
            id="patient-view-all-alerts-btn"
            onClick={onNavigateToAlerts}
            className="inline-flex items-center gap-1 text-amber-900 font-bold bg-amber-200/70 hover:bg-amber-200 px-3 py-1.5 rounded-lg text-xs transition shrink-0 cursor-pointer"
          >
            <span>{isHindi ? 'सभी अलर्ट देखें' : 'View Advisories'}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* TOP GRID: ABHA IDENTITY CARD, SWASTHYA SCORE & PROMINENT EMERGENCY QR */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* ABHA DIGITAL HEALTH IDENTITY CARD (Left 4 cols) */}
        <div className="lg:col-span-4 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white rounded-3xl p-6 shadow-xl border border-slate-700/80 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -right-8 -bottom-8 w-40 h-40 rounded-full bg-emerald-500/10 blur-2xl pointer-events-none" />
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <ShieldCheck className="w-32 h-32 text-white" />
          </div>

          <div>
            {/* Card Header */}
            <div className="flex items-center justify-between border-b border-slate-700/80 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded bg-emerald-600 flex items-center justify-center text-white font-bold text-xs">
                  SC
                </div>
                <div>
                  <h3 className="font-extrabold text-sm uppercase tracking-wide text-white">Swasthya Card</h3>
                  <p className="text-[10px] text-slate-400">ABDM-Compatible Sovereign Vault</p>
                </div>
              </div>
              <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-emerald-400/30">
                ACTIVE
              </span>
            </div>

            {/* Patient Details */}
            <div className="mt-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Beneficiary Name</span>
                  <h4 className="text-xl font-black text-white mt-0.5 tracking-tight">{patient.fullName}</h4>
                  <p className="text-xs text-slate-300">
                    {patient.gender || 'Patient'} • {patient.age} Yrs • DOB: {patient.dateOfBirth || 'N/A'}
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Blood Group</span>
                  <span className="inline-block bg-rose-600/90 text-white font-black text-lg px-2.5 py-0.5 rounded-lg mt-0.5 shadow-sm">
                    {bloodGroupDisplay}
                  </span>
                </div>
              </div>

              {/* ABHA Number Bar */}
              <div className="bg-slate-950/80 rounded-xl p-3 border border-slate-700/80">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Ayushman Bharat Health Account (ABHA ID)</span>
                <span className="font-mono text-base font-bold text-emerald-300 tracking-wider block mt-0.5">
                  {patient.abhaId || 'ABHA Not Linked'}
                </span>
                <span className="text-[11px] font-mono text-slate-400 block mt-0.5">
                  Address: {patient.abhaAddress || 'N/A'}
                </span>
              </div>
            </div>
          </div>

          {/* Card Footer */}
          <div className="mt-6 pt-3 border-t border-slate-700/80 flex items-center justify-between text-[11px] text-slate-400">
            <span>District: <strong className="text-slate-200">{patient.address?.district || 'Delhi'}</strong></span>
            <span>PIN: <strong className="text-slate-200">{patient.address?.pinCode || '110001'}</strong></span>
          </div>
        </div>

        {/* SWASTHYA WELLNESS INDICATOR (Middle 4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 shadow-sm border border-slate-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">
                    {isHindi ? 'स्वास्थ्य वेलनेस संकेतक' : 'Swasthya Wellness Indicator'}
                  </h3>
                  <p className="text-[11px] text-slate-500">Preventive Routine & Screening Adherence</p>
                </div>
              </div>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                Optimal Zone
              </span>
            </div>

            {/* Score Ring / Numerical Representation */}
            <div className="my-4 flex items-center gap-4">
              <div className="relative w-20 h-20 rounded-full bg-slate-50 border-4 border-emerald-500 flex items-center justify-center shadow-inner shrink-0">
                <div className="text-center">
                  <span className="text-2xl font-black text-slate-900 leading-none">{healthScore}</span>
                  <span className="block text-[10px] text-slate-400 font-bold">/ 100</span>
                </div>
              </div>

              <div className="space-y-1">
                <h4 className="font-bold text-slate-900 text-sm">Preventive Adherence Level</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Composite wellness score derived from periodic diagnostic monitoring, medication continuity, and preventive checkups.
                </p>
              </div>
            </div>

            {/* 4-Factor Breakdown */}
            <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Regular Biomarker Monitoring:</span>
                <span className="font-bold text-slate-900">{scoreFactors.regularMonitoring} / 30</span>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div className="bg-blue-600 h-full rounded-full" style={{ width: `${(scoreFactors.regularMonitoring / 30) * 100}%` }} />
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-slate-600">Chronic Care Adherence:</span>
                <span className="font-bold text-slate-900">{scoreFactors.chronicManagement} / 30</span>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${(scoreFactors.chronicManagement / 30) * 100}%` }} />
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-slate-600">Preventive Care & Vaccines:</span>
                <span className="font-bold text-slate-900">{scoreFactors.preventiveVaccination} / 20</span>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div className="bg-teal-600 h-full rounded-full" style={{ width: `${(scoreFactors.preventiveVaccination / 20) * 100}%` }} />
              </div>
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-slate-100 text-[10px] text-slate-500 bg-slate-50 p-2 rounded-xl">
            <strong>Indicator Disclaimer: </strong>
            Simulated composite indicator based on preventive screenings and routine check-up adherence. Not a clinical diagnostic metric.
          </div>
        </div>

        {/* PROMINENT EMERGENCY QR CARD (Right 4 cols) */}
        <div className="lg:col-span-4 bg-rose-50 border-2 border-rose-400 rounded-3xl p-6 shadow-sm flex flex-col justify-between relative overflow-hidden">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-rose-200">
              <div className="flex items-center gap-2 text-rose-900">
                <ShieldAlert className="w-5 h-5 text-rose-600" />
                <h3 className="font-black text-sm uppercase tracking-wide">Emergency QR Lifeline</h3>
              </div>
              <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase ${
                hasActiveEmergencyToken
                  ? 'bg-rose-600 text-white'
                  : 'bg-amber-600 text-white'
              }`}>
                {hasActiveEmergencyToken ? 'Break-Glass Token' : 'Action Required'}
              </span>
            </div>

            {/* QR Micro Preview & Warning */}
            <div className="my-4 flex items-center gap-4">
              {hasActiveEmergencyToken ? (
                <div
                  onClick={onOpenEmergencyModal}
                  className="p-2 bg-white rounded-2xl shadow-sm border border-rose-200 cursor-pointer hover:scale-105 transition transform shrink-0"
                  title="Click to expand Emergency QR"
                >
                  <QRCodeSVG value={emergencyUrl} size={84} level="M" />
                </div>
              ) : (
                <div
                  onClick={onOpenEmergencyModal}
                  className="w-20 h-20 rounded-2xl bg-rose-100 border-2 border-dashed border-rose-300 flex flex-col items-center justify-center text-rose-600 cursor-pointer hover:bg-rose-200/60 transition shrink-0 p-1 text-center"
                  title="Click to generate Emergency QR"
                >
                  <QrCode className="w-6 h-6 mb-1" />
                  <span className="text-[9px] font-bold leading-tight">No Active QR</span>
                </div>
              )}

              <div className="space-y-1 text-xs text-rose-900">
                <span className="font-bold text-rose-950 block">Minimal Disclosure Token</span>
                <p className="text-[11px] text-rose-800 leading-snug">
                  Encodes a secure token for first responders granting access only to: <strong>Blood Group ({bloodGroupDisplay})</strong>,{' '}
                  <strong>Critical Drug Allergies</strong>, and <strong>Emergency Contacts</strong>.
                </p>
                <p className="text-[10px] text-rose-700 font-medium">
                  Full diagnostic files and consultation records are never exposed on this QR.
                </p>
              </div>
            </div>
          </div>

          {/* Action Trigger Button */}
          <button
            id="patient-dashboard-open-emergency-qr-btn"
            onClick={onOpenEmergencyModal}
            className="w-full mt-2 py-3 px-4 bg-rose-600 hover:bg-rose-700 text-white text-xs font-black rounded-xl shadow-md flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <QrCode className="w-4 h-4" />
            <span>
              {hasActiveEmergencyToken
                ? isHindi
                  ? 'आपातकालीन QR कोड दिखाएं'
                  : 'DISPLAY EMERGENCY QR'
                : isHindi
                ? 'आपातकालीन QR कोड उत्पन्न करें'
                : 'GENERATE EMERGENCY QR'}
            </span>
          </button>
        </div>
      </div>

      {/* QUICK SHORTCUT CARDS: SCHEME MATCHES, MEDICINE LOCATOR & HOSPITAL PORTAL */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Scheme Matching Summary Card */}
        <div
          onClick={onNavigateToSchemes}
          className="bg-white hover:bg-blue-50/50 p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between cursor-pointer transition"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-xs sm:text-sm">
                {isHindi ? 'सरकारी योजना पात्रता' : 'Govt Scheme Matcher'}
              </h4>
              <p className="text-[11px] text-slate-600">
                {eligibleSchemesCount} potential matching schemes (PM-JAY, RVY)
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
        </div>

        {/* Medicine & Jan Aushadhi Locator Card */}
        <div
          onClick={onNavigateToMedicines}
          className="bg-white hover:bg-emerald-50/50 p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between cursor-pointer transition"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <Pill className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-xs sm:text-sm">
                {isHindi ? 'दवा एवं जनऔषधि केंद्र' : 'Jan Aushadhi Price Engine'}
              </h4>
              <p className="text-[11px] text-slate-600">
                Save up to 89% on essential & cardiac medications
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
        </div>

        {/* Hospital Upload Simulator */}
        <div
          onClick={onNavigateToHospital}
          className="bg-white hover:bg-slate-50/80 p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between cursor-pointer transition"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-xs sm:text-sm">
                {isHindi ? 'अस्पताल पोर्टल' : 'Hospital Provider Portal'}
              </h4>
              <p className="text-[11px] text-slate-600">
                ABDM consent gateway & AI clinical report extractor
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
        </div>
      </div>

      {/* ABDM PATIENT CONSENT & DATA ACCESS LAYER */}
      <ConsentManagementSection
        patient={patient}
        onConsentChange={onRetryFetch}
        language={language}
      />

      {/* PUBLIC HEALTH RESEARCH & INTELLIGENCE CONTRIBUTION LAYER (STEP 9) */}
      <ResearchConsentCard
        onNavigateToIntelligence={onNavigateToIntelligence}
        language={language}
      />

      {/* MAIN CONTENT SPLIT: MEDICAL RECORDS (Left 8 cols) & AI HEALTH ASSISTANT (Right 4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* MEDICAL RECORDS SECTION (8 cols) */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-5">
          {/* Section Header with Category Tabs */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-lg text-slate-900">
                  {isHindi ? 'डिजिटल मेडिकल रिकॉर्ड्स' : 'Digital Medical Records'}
                </h3>
                <span className="bg-slate-100 text-slate-700 text-xs font-bold px-2 py-0.5 rounded-full">
                  {(records || []).length} Records
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Prescriptions, laboratory test reports, and cardiology consultation summaries.
              </p>
            </div>

            {/* Search Input & FHIR Export */}
            <div className="flex items-center gap-2">
              <div className="relative w-full sm:w-48">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  id="patient-search-records-input"
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search records..."
                  className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800"
                />
              </div>

              <button
                id="patient-export-fhir-btn"
                onClick={handleExportFhir}
                disabled={isExportingFhir}
                title="FHIR R4 Export — Development / ABDM Simulation"
                className="px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 text-xs font-bold rounded-lg transition flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-50"
              >
                {isExportingFhir ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : fhirExportSuccess ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Download className="w-3.5 h-3.5 text-purple-600" />
                )}
                <span>{fhirExportSuccess ? 'Exported!' : 'Export FHIR R4'}</span>
              </button>
            </div>
          </div>

          {/* Category Filter Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-xs">
            <button
              id="record-filter-all-btn"
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All Records ({(records || []).length})
            </button>
            <button
              id="record-filter-lab-btn"
              onClick={() => setSelectedCategory('lab-report')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                selectedCategory === 'lab-report'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Lab Tests
            </button>
            <button
              id="record-filter-consultation-btn"
              onClick={() => setSelectedCategory('consultation-note')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                selectedCategory === 'consultation-note'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Consultations
            </button>
            <button
              id="record-filter-imaging-btn"
              onClick={() => setSelectedCategory('imaging-radiology')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                selectedCategory === 'imaging-radiology'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Imaging / X-Ray
            </button>
          </div>

          {/* Records List */}
          <div className="space-y-3">
            {filteredRecords.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-300">
                <FileText className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <p className="text-xs text-slate-600 font-medium">No medical records match your current filter.</p>
              </div>
            ) : (
              filteredRecords.map((record) => (
                <div
                  key={record.id}
                  id={`patient-record-card-${record.id}`}
                  onClick={() => onSelectRecord(record)}
                  className="p-4 bg-slate-50/70 hover:bg-slate-100/90 border border-slate-200 rounded-2xl transition cursor-pointer space-y-3 group"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                          {record.category.replace('-', ' ')}
                        </span>
                        {record.isVerified && (
                          <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1">
                            <ShieldCheck className="w-3 h-3 text-emerald-600" />
                            Verified Provider
                          </span>
                        )}
                        <span className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {record.date}
                        </span>
                      </div>
                      <h4 className="font-bold text-slate-900 text-sm group-hover:text-blue-700 transition">
                        {record.title}
                      </h4>
                      <p className="text-xs text-slate-600 flex items-center gap-2">
                        <span>{record.hospitalName}</span>
                        <span>•</span>
                        <span>{record.doctorName}</span>
                      </p>
                    </div>

                    <button
                      id={`view-record-details-${record.id}-btn`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white group-hover:bg-blue-600 group-hover:text-white text-slate-700 text-xs font-semibold rounded-lg border border-slate-300 group-hover:border-blue-600 shadow-2xs transition self-start sm:self-center shrink-0 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-blue-500 group-hover:text-white" />
                      <span>View AI Summary</span>
                    </button>
                  </div>

                  {/* Micro AI Summary Preview snippet */}
                  {record.aiSummary && (
                    <div className="p-3 bg-blue-50/80 rounded-xl border border-blue-200/60 text-xs text-slate-700 flex items-start gap-2.5">
                      <Sparkles className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <p className="line-clamp-2 text-slate-800 font-medium">
                        {record.aiSummary.summary}
                      </p>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* AI HEALTH ASSISTANT PANEL (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 shadow-sm border border-slate-200 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">
                    {isHindi ? 'स्वास्थ्य एआई सहायक' : 'Swasthya Health Assistant'}
                  </h3>
                  <p className="text-[10px] text-slate-500">Plain-language medical explainer</p>
                </div>
              </div>
              <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                Gemini 3.7
              </span>
            </div>

            {/* Disclaimer pill */}
            <div className="mt-3 p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-900 leading-snug flex items-start gap-2">
              <Info className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
              <span>
                <strong>Educational only: </strong>
                AI does not diagnose diseases. Consult your doctor for medical decisions.
              </span>
            </div>

            {/* Chat message stream */}
            <div className="mt-3 space-y-2.5 max-h-72 overflow-y-auto pr-1 text-xs scrollbar-thin">
              {chatHistory.map((msg, i) => (
                <div
                  key={i}
                  className={`p-3 rounded-2xl leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-blue-600 text-white ml-6 rounded-br-none shadow-xs'
                      : 'bg-slate-100 text-slate-800 mr-4 rounded-bl-none border border-slate-200/80'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                </div>
              ))}
              {aiLoading && (
                <div className="p-3 bg-slate-100 text-slate-600 rounded-2xl mr-4 rounded-bl-none border border-slate-200 flex items-center gap-2 text-xs">
                  <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                  <span>Synthesizing plain-language explanation...</span>
                </div>
              )}
            </div>

            {/* Quick suggested chips */}
            <div className="mt-3 pt-2 border-t border-slate-100 space-y-1.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Suggested Questions</span>
              <div className="flex flex-wrap gap-1">
                <button
                  onClick={() => {
                    setAiQuestion('What does an elevated HbA1c level mean?');
                  }}
                  className="text-[11px] bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-1 rounded-md transition text-left cursor-pointer"
                >
                  "What does HbA1c 8.1% mean?"
                </button>
                <button
                  onClick={() => {
                    setAiQuestion('Am I eligible for Ayushman Bharat PM-JAY?');
                  }}
                  className="text-[11px] bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-1 rounded-md transition text-left cursor-pointer"
                >
                  "Check PM-JAY eligibility"
                </button>
              </div>
            </div>
          </div>

          {/* Input Box */}
          <div className="pt-2 border-t border-slate-100">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendQuestion();
              }}
              className="flex items-center gap-1.5"
            >
              <input
                id="patient-ask-ai-input"
                type="text"
                value={aiQuestion}
                onChange={(e) => setAiQuestion(e.target.value)}
                placeholder="Ask about your reports, schemes..."
                className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-800"
              />
              <button
                id="patient-ask-ai-submit-btn"
                type="submit"
                disabled={!aiQuestion.trim() || aiLoading}
                className="p-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-xl shadow-xs transition cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
