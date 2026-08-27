import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  AlertTriangle,
  Heart,
  Pill,
  Phone,
  Clock,
  MapPin,
  CheckCircle2,
  Lock,
  PhoneCall,
  User,
  Activity,
  AlertCircle,
  FileSpreadsheet,
  Ban,
  Calendar,
  KeyRound,
  ShieldCheck,
  RefreshCw,
  ArrowLeft
} from 'lucide-react';
import { Patient, EmergencyAccessLog } from '../types';
import { fetchEmergencyAccessData, EmergencyAccessResponse } from '../services/emergencyService';

interface EmergencyScanViewProps {
  token?: string;
  patient?: Patient;
  onReturnToDashboard: () => void;
}

export const EmergencyScanView: React.FC<EmergencyScanViewProps> = ({
  token: initialToken,
  patient,
  onReturnToDashboard,
}) => {
  const [token, setToken] = useState<string>(
    initialToken || patient?.emergencyProfile.emergencyToken || 'DEMO-EMG-TOK-9824F1'
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [accessResponse, setAccessResponse] = useState<EmergencyAccessResponse | null>(null);
  const [callActive, setCallActive] = useState<string | null>(null);
  const [responderRole, setResponderRole] = useState<string>('ED Doctor');
  const [facilityName, setFacilityName] = useState<string>('National Apex Hospital — DEMO (Trauma Center)');

  const resolveTokenAccess = async (tokenToTest: string) => {
    try {
      setLoading(true);
      const res = await fetchEmergencyAccessData(tokenToTest, {
        role: responderRole,
        facility: facilityName,
        reason: 'Acute emergency presentation / unconscious break-glass triage',
      });
      setAccessResponse(res);
    } catch (e: any) {
      setAccessResponse({
        success: false,
        error: 'NETWORK_ERROR',
        message: e.message || 'Failed to connect to Swasthya emergency verification server.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      resolveTokenAccess(token);
    }
  }, [token, responderRole, facilityName]);

  const handleCallSimulate = (phone: string, name: string) => {
    setCallActive(`${name} (${phone})`);
    setTimeout(() => {
      setCallActive(null);
    }, 4000);
  };

  // 1. LOADING STATE
  if (loading) {
    return (
      <div className="bg-white rounded-3xl p-12 shadow-md border border-slate-200 text-center max-w-2xl mx-auto my-8 space-y-6">
        <div className="w-16 h-16 rounded-full bg-rose-100 flex items-center justify-center mx-auto text-rose-600 animate-pulse">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-bold text-slate-900">Validating Emergency QR Token...</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Verifying cryptographic token hash, checking revocation lists, and registering immutable audit log.
          </p>
        </div>
        <div className="flex justify-center items-center gap-2 text-xs font-semibold text-rose-700">
          <RefreshCw className="w-4 h-4 animate-spin" />
          <span>Hashing token & enforcing minimal disclosure sandbox</span>
        </div>
      </div>
    );
  }

  // 2. ERROR / BLOCKED STATE (Revoked, Expired, Invalid)
  if (!accessResponse || !accessResponse.success || !accessResponse.data) {
    const errorType = accessResponse?.error;
    const isRevoked = errorType === 'REVOKED_TOKEN';
    const isExpired = errorType === 'EXPIRED_TOKEN';

    return (
      <div className="space-y-6 animate-in fade-in duration-200 max-w-3xl mx-auto">
        <div className="bg-rose-900 text-white rounded-2xl p-6 shadow-xl border-2 border-rose-700">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center text-white shrink-0">
              <Ban className="w-7 h-7 text-rose-300" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="bg-rose-800 text-rose-200 text-[10px] font-black uppercase px-2 py-0.5 rounded border border-rose-600">
                  Security Block Enforced
                </span>
                <span className="font-mono text-xs text-rose-200">
                  Token: {token.substring(0, 16)}...
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                {isRevoked
                  ? 'EMERGENCY ACCESS REJECTED: TOKEN REVOKED'
                  : isExpired
                  ? 'EMERGENCY ACCESS REJECTED: TOKEN EXPIRED'
                  : 'EMERGENCY ACCESS REJECTED: INVALID TOKEN'}
              </h2>
              <p className="text-xs text-rose-200 mt-1">
                {accessResponse?.message || 'Access to patient emergency profile was denied.'}
              </p>
            </div>
          </div>
        </div>

        {/* Diagnostic Card for First Responder */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-4">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-base pb-3 border-b border-slate-100">
            <AlertCircle className="w-5 h-5 text-rose-600" />
            <span>Audit & Verification Failure Details</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <span className="text-slate-500 block text-[11px]">Security Assessment:</span>
              <span className="font-bold text-rose-700">
                {isRevoked ? 'Revoked by Patient' : isExpired ? 'QR Expired' : 'Invalid / Unregistered Token'}
              </span>
            </div>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <span className="text-slate-500 block text-[11px]">Audit Record:</span>
              <span className="font-bold text-slate-800">
                Logged to ABDM Access Audit Ledger (Status: {accessResponse?.error || 'REJECTED'})
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            In compliance with patient consent protocols, revoked or expired break-glass credentials cannot decrypt medical
            indicators. If this is an active trauma case, please perform standard emergency stabilization and verify patient
            identity through national ID or emergency caregiver contact.
          </p>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <button
              onClick={() => resolveTokenAccess(token)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry Verification</span>
            </button>

            <button
              onClick={onReturnToDashboard}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Dashboard</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. VALID EMERGENCY ACCESS SCREEN
  const data = accessResponse.data;
  const accessTimestamp = new Date(data.accessTimestamp || Date.now()).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'medium',
  });

  return (
    <div id="emergency-scan-breakglass-view" className="space-y-6 animate-in fade-in duration-200 max-w-6xl mx-auto">
      {/* Top Prominent Emergency Header Banner */}
      <div className="bg-rose-700 text-white rounded-2xl p-5 sm:p-6 shadow-xl border-2 border-rose-600">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center text-white shrink-0 shadow-inner">
              <ShieldAlert className="w-7 h-7 animate-pulse" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="bg-white text-rose-800 text-xs font-black px-2.5 py-0.5 rounded uppercase tracking-wider">
                  🚨 Paramedic & Emergency Triage View
                </span>
                <span className="bg-emerald-900/80 text-emerald-200 text-[11px] font-bold px-2 py-0.5 rounded border border-emerald-400/40 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  {data.auditConfirmation}
                </span>
                <span className="bg-rose-950/70 text-rose-100 text-[11px] font-mono px-2 py-0.5 rounded border border-rose-500/40">
                  Ref: #{data.auditLogId?.substring(0, 12)}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight mt-1">
                {data.bannerText.toUpperCase()}
              </h2>
              <p className="text-xs text-rose-100 mt-0.5">
                Break-Glass minimal disclosure authorized for immediate life-support triage.
              </p>
            </div>
          </div>

          <div className="bg-rose-950/60 border border-rose-400/30 rounded-xl p-3 text-right text-xs text-rose-200 shrink-0">
            <div className="flex items-center gap-1.5 justify-start md:justify-end text-white font-semibold">
              <Clock className="w-3.5 h-3.5 text-amber-300" />
              <span>Timestamp: {accessTimestamp}</span>
            </div>
            <p className="text-[11px] text-emerald-300 font-semibold mt-0.5">✓ Persistent Access Record Created</p>
          </div>
        </div>
      </div>

      {/* Call simulation notification banner if active */}
      {callActive && (
        <div className="bg-emerald-600 text-white p-4 rounded-xl shadow-lg flex items-center justify-between animate-bounce">
          <div className="flex items-center gap-3">
            <PhoneCall className="w-6 h-6 animate-pulse" />
            <div>
              <p className="font-bold text-sm">Initiating Emergency Call Simulation</p>
              <p className="text-xs text-emerald-100">Connecting to {callActive}...</p>
            </div>
          </div>
          <span className="text-xs bg-emerald-800 px-3 py-1 rounded font-semibold">Dialing Emergency Contact</span>
        </div>
      )}

      {/* 3-SECOND RAPID TRIAGE GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Triage Column (Name, Blood Group, Critical Allergies) */}
        <div className="lg:col-span-6 space-y-6">
          {/* Patient Identity & Blood Group Header Card */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  EMERGENCY HEALTH PROFILE
                </span>
                <h3 className="text-2xl font-black text-slate-900 mt-0.5">{data.patientName}</h3>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 mt-1">
                  <span className="font-semibold">{data.age} Years</span>
                  <span>•</span>
                  <span>{data.gender}</span>
                  <span>•</span>
                  <span className="text-emerald-700 font-bold">ABDM-Ready Health Profile</span>
                </div>
              </div>

              {/* Huge Blood Group Badge for immediate 3-second readability */}
              <div className="text-center bg-rose-50 border-2 border-rose-600 rounded-2xl px-5 py-3 shadow-sm">
                <span className="block text-[10px] font-black text-rose-800 uppercase tracking-wider">Blood Group</span>
                <span className="text-3xl sm:text-4xl font-black text-rose-600">{data.bloodGroup}</span>
              </div>
            </div>

            {/* Implants / Organ Donor status */}
            <div className="mt-4 pt-2 grid grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <span className="text-slate-500 block text-[11px]">Implants / Devices:</span>
                <span className="font-bold text-slate-800">{data.pacemakerOrImplant || 'None Reported'}</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <span className="text-slate-500 block text-[11px]">Organ Donor:</span>
                <span className={`font-bold ${data.organDonorStatus ? 'text-emerald-700' : 'text-slate-700'}`}>
                  {data.organDonorStatus ? '✓ Registered Donor' : 'Not Registered'}
                </span>
              </div>
            </div>
          </div>

          {/* CRITICAL DRUG ALLERGIES (High Priority Red Box) */}
          <div className="bg-rose-50 border-2 border-rose-400 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-2 text-rose-900 mb-3">
              <AlertTriangle className="w-5 h-5 text-rose-600" />
              <h4 className="font-black text-base uppercase tracking-tight">
                CRITICAL LIFE-THREATENING ALLERGIES
              </h4>
            </div>

            <div className="space-y-2.5">
              {data.criticalAllergies.length === 0 ? (
                <p className="text-xs text-slate-600 bg-white p-3 rounded-xl border border-rose-200">
                  No known life-threatening allergies recorded on emergency file.
                </p>
              ) : (
                data.criticalAllergies.map((allergy, idx) => (
                  <div
                    key={idx}
                    className="bg-white border border-rose-200 rounded-xl p-3.5 shadow-xs flex items-start justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">{allergy.allergen}</span>
                        <span className="bg-rose-600 text-white text-[10px] font-black px-2 py-0.5 rounded uppercase">
                          {allergy.severity}
                        </span>
                      </div>
                      <p className="text-xs text-rose-800 font-medium mt-1">
                        ⚠️ Reaction: {allergy.reaction}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {data.specialEmergencyInstructions && (
              <div className="mt-3 p-3 bg-rose-100/70 border border-rose-300 rounded-xl text-xs text-rose-900">
                <strong className="font-bold">Special Paramedic Instruction: </strong>
                {data.specialEmergencyInstructions}
              </div>
            )}
          </div>
        </div>

        {/* Right Triage Column (Chronic Conditions, Critical Meds, Emergency Contacts) */}
        <div className="lg:col-span-6 space-y-6">
          {/* Chronic Conditions */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-2 text-slate-900 mb-3 pb-2 border-b border-slate-100">
              <Heart className="w-5 h-5 text-rose-500" />
              <h4 className="font-bold text-base">Critical Medical Conditions</h4>
            </div>

            <div className="space-y-2.5">
              {data.chronicConditions.length === 0 ? (
                <p className="text-xs text-slate-500">No chronic conditions listed.</p>
              ) : (
                data.chronicConditions.map((cond, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-sm">{cond.name}</span>
                      {cond.diagnosedYear && (
                        <span className="text-[11px] text-slate-500 font-mono">Since {cond.diagnosedYear}</span>
                      )}
                    </div>
                    {cond.notes && <p className="text-xs text-slate-600 mt-1">{cond.notes}</p>}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Current Critical Medications */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-2 text-slate-900 mb-3 pb-2 border-b border-slate-100">
              <Pill className="w-5 h-5 text-blue-600" />
              <h4 className="font-bold text-base">Critical Medications</h4>
            </div>

            <div className="space-y-2.5">
              {data.criticalMedications.length === 0 ? (
                <p className="text-xs text-slate-500">No critical medications listed.</p>
              ) : (
                data.criticalMedications.map((med, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-blue-50/50 border border-blue-100 rounded-xl flex items-start justify-between gap-3"
                  >
                    <div>
                      <span className="font-bold text-slate-900 text-sm">
                        {med.name} ({med.dosage})
                      </span>
                      <p className="text-xs text-slate-600 mt-0.5">Freq: {med.frequency}</p>
                      <p className="text-[11px] text-blue-800 font-semibold mt-1">Critical For: {med.criticalFor}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Emergency Contacts (1-Click Call) */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-2 text-slate-900 mb-3 pb-2 border-b border-slate-100">
              <Phone className="w-5 h-5 text-emerald-600" />
              <h4 className="font-bold text-base">Emergency Contacts (1-Touch Call)</h4>
            </div>

            <div className="space-y-3">
              {data.emergencyContacts.map((contact, idx) => (
                <div
                  key={idx}
                  className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">{contact.name}</span>
                      <span className="text-xs text-slate-500 font-medium">({contact.relation})</span>
                      {contact.isPrimary && (
                        <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded">
                          Primary
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-xs text-slate-700 font-bold mt-1 block">{contact.phone}</span>
                  </div>

                  <button
                    id={`emergency-call-contact-${idx}-btn`}
                    onClick={() => handleCallSimulate(contact.phone, contact.name)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg shadow transition cursor-pointer"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call Now</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ABDM Security & Minimal Disclosure Safeguard Notice */}
      <div className="bg-slate-100 border border-slate-300 rounded-2xl p-5 text-slate-700 text-xs space-y-2">
        <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
          <Lock className="w-4 h-4 text-slate-600" />
          <span>Why Complete Medical History & Diagnostic PDFs Are Not Exposed Here</span>
        </div>
        <p className="leading-relaxed">
          Under national ABDM consent and data-minimization guidelines, emergency break-glass mechanisms are restricted strictly to
          essential resuscitation and triage indicators (Blood Group, Fatal Drug Allergies, Implants, Emergency Contacts). Full
          diagnostic PDFs, mental health records, and detailed consultation notes remain encrypted and require explicit OTP or registered
          hospital consent.
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-500 border-t border-slate-200">
          <span>Audit Log ID: <strong className="text-slate-800 font-mono">{data.auditLogId}</strong></span>
          <span>Access Type: <strong className="text-slate-800 font-mono">EMERGENCY_QR</strong></span>
          <span>Last Updated: <strong className="text-slate-800">{new Date(data.lastUpdated).toLocaleDateString('en-IN')}</strong></span>
          <button
            id="emergency-view-return-btn"
            onClick={onReturnToDashboard}
            className="text-blue-700 font-bold hover:underline cursor-pointer"
          >
            ← Return to Swasthya Card App
          </button>
        </div>
      </div>
    </div>
  );
};
