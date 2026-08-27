import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Building2,
  Clock,
  UserCheck,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Plus,
  Lock,
  ChevronRight,
  Sparkles,
  Calendar,
  Filter,
  FileText,
  AlertTriangle,
  RefreshCw,
  Loader2,
  X,
  Radio
} from 'lucide-react';
import { ConsentRecord, Hospital, Patient } from '../types';
import { AuthService } from '../services/authService';
import { MOCK_HOSPITALS } from '../data/mockData';

interface ConsentManagementSectionProps {
  patient: Patient;
  onConsentChange?: () => void;
  language?: 'en' | 'hi';
}

export const ConsentManagementSection: React.FC<ConsentManagementSectionProps> = ({
  patient,
  onConsentChange,
  language = 'en',
}) => {
  const [consents, setConsents] = useState<ConsentRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [filterTab, setFilterTab] = useState<'active' | 'pending' | 'history'>('active');
  const [isGrantModalOpen, setIsGrantModalOpen] = useState<boolean>(false);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Proactive Grant Form State
  const [selectedHospitalId, setSelectedHospitalId] = useState<string>(MOCK_HOSPITALS[0].id);
  const [doctorName, setDoctorName] = useState<string>('Dr. Rajesh Verma');
  const [doctorReg, setDoctorReg] = useState<string>('DMC-49210');
  const [purpose, setPurpose] = useState<string>('Cardiology Follow-up & Diagnostic Consultation');
  const [selectedRecords, setSelectedRecords] = useState<string[]>([
    'lab-report',
    'prescription',
    'consultation-note',
  ]);
  const [durationOption, setDurationOption] = useState<string>('7d');
  const [isSubmittingGrant, setIsSubmittingGrant] = useState<boolean>(false);

  const isHindi = language === 'hi';

  const loadConsents = async () => {
    try {
      setIsLoading(true);
      const data = await AuthService.getConsents();
      setConsents(data);
    } catch (e: any) {
      console.warn('Failed to fetch consents:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadConsents();
  }, [patient.id]);

  const activeConsents = consents.filter((c) => c.status === 'Active');
  const pendingConsents = consents.filter((c) => c.status === 'Pending');
  const historyConsents = consents.filter((c) => c.status === 'Revoked' || c.status === 'Expired' || c.status === 'Rejected');

  const handleApprove = async (consentId: string) => {
    try {
      setActionLoadingId(consentId);
      await AuthService.approveConsent(consentId);
      setFeedbackMsg({
        type: 'success',
        text: isHindi ? 'सहमति सफलतापूर्वक स्वीकृत की गई।' : 'Consent approved. Hospital can now access authorized records.',
      });
      await loadConsents();
      onConsentChange?.();
    } catch (e: any) {
      setFeedbackMsg({
        type: 'error',
        text: e.message || 'Failed to approve consent request',
      });
    } finally {
      setActionLoadingId(null);
      setTimeout(() => setFeedbackMsg(null), 4000);
    }
  };

  const handleReject = async (consentId: string) => {
    try {
      setActionLoadingId(consentId);
      await AuthService.rejectConsent(consentId, 'Declined by patient');
      setFeedbackMsg({
        type: 'success',
        text: isHindi ? 'सहमति अनुरोध अस्वीकार कर दिया गया।' : 'Consent request rejected.',
      });
      await loadConsents();
      onConsentChange?.();
    } catch (e: any) {
      setFeedbackMsg({
        type: 'error',
        text: e.message || 'Failed to reject consent request',
      });
    } finally {
      setActionLoadingId(null);
      setTimeout(() => setFeedbackMsg(null), 4000);
    }
  };

  const handleRevoke = async (consentId: string) => {
    try {
      setActionLoadingId(consentId);
      await AuthService.revokeConsent(consentId);
      setFeedbackMsg({
        type: 'success',
        text: isHindi ? 'सहमति तत्काल प्रभाव से रद्द कर दी गई है।' : 'Consent revoked immediately. Hospital access terminated.',
      });
      await loadConsents();
      onConsentChange?.();
    } catch (e: any) {
      setFeedbackMsg({
        type: 'error',
        text: e.message || 'Failed to revoke consent',
      });
    } finally {
      setActionLoadingId(null);
      setTimeout(() => setFeedbackMsg(null), 4000);
    }
  };

  const handleGrantConsentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const hosp = MOCK_HOSPITALS.find((h) => h.id === selectedHospitalId) || MOCK_HOSPITALS[0];
    const durationHoursMap: Record<string, number> = {
      '24h': 24,
      '3d': 72,
      '7d': 168,
      '30d': 720,
    };

    try {
      setIsSubmittingGrant(true);
      await AuthService.grantConsent({
        hospitalId: hosp.id,
        requestedByHospital: hosp.name,
        doctorName,
        doctorRegistration: doctorReg,
        purpose,
        recordsShared: selectedRecords,
        durationHours: durationHoursMap[durationOption] || 168,
        durationOption,
      });

      setFeedbackMsg({
        type: 'success',
        text: isHindi
          ? `${hosp.name} के लिए सहमति सफलतापूर्वक जारी की गई।`
          : `Consent granted to ${hosp.name}. Active immediately.`,
      });
      setIsGrantModalOpen(false);
      await loadConsents();
      onConsentChange?.();
    } catch (e: any) {
      setFeedbackMsg({
        type: 'error',
        text: e.message || 'Failed to grant consent',
      });
    } finally {
      setIsSubmittingGrant(false);
      setTimeout(() => setFeedbackMsg(null), 4000);
    }
  };

  const toggleRecordType = (type: string) => {
    if (selectedRecords.includes(type)) {
      if (selectedRecords.length > 1) {
        setSelectedRecords(selectedRecords.filter((t) => t !== type));
      }
    } else {
      setSelectedRecords([...selectedRecords, type]);
    }
  };

  return (
    <div id="patient-consent-management-section" className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-6">
      {/* Header with Title & Grant CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
              <UserCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-slate-900">
              {isHindi ? 'सहमति और डेटा साझाकरण नियंत्रण' : 'Consent & Clinical Data Access'}
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {isHindi
              ? 'एबीएचए आर्किटेक्चर के तहत अस्पतालों और डॉक्टरों के साथ साझा किए जाने वाले मेडिकल रिकॉर्ड्स का संपूर्ण नियंत्रण।'
              : 'Patient-controlled consent layer under ABDM. Authorize, approve, or instantly revoke doctor access.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="refresh-consents-btn"
            onClick={loadConsents}
            title="Refresh Consents"
            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <button
            id="patient-grant-new-consent-btn"
            onClick={() => setIsGrantModalOpen(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{isHindi ? 'नई सहमति प्रदान करें' : 'Grant New Hospital Consent'}</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedbackMsg && (
        <div
          className={`p-3.5 rounded-2xl text-xs font-medium flex items-center gap-2 transition animate-in fade-in ${
            feedbackMsg.type === 'success'
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border border-rose-200 text-rose-900'
          }`}
        >
          {feedbackMsg.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{feedbackMsg.text}</span>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-100 pb-2 text-xs">
        <button
          id="consent-tab-active-btn"
          onClick={() => setFilterTab('active')}
          className={`px-3.5 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 cursor-pointer ${
            filterTab === 'active'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Active Consents ({activeConsents.length})</span>
        </button>

        <button
          id="consent-tab-pending-btn"
          onClick={() => setFilterTab('pending')}
          className={`px-3.5 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 cursor-pointer ${
            filterTab === 'pending'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200'
          }`}
        >
          <Clock className="w-3.5 h-3.5 text-amber-600 group-hover:text-white" />
          <span>Pending Requests ({pendingConsents.length})</span>
        </button>

        <button
          id="consent-tab-history-btn"
          onClick={() => setFilterTab('history')}
          className={`px-3.5 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 cursor-pointer ${
            filterTab === 'history'
              ? 'bg-slate-800 text-white shadow-xs'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          <span>History & Revoked ({historyConsents.length})</span>
        </button>
      </div>

      {/* TAB CONTENT: ACTIVE CONSENTS */}
      {filterTab === 'active' && (
        <div className="space-y-3">
          {activeConsents.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-300">
              <Lock className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <h4 className="font-bold text-slate-800 text-sm">No Active Hospital Consents</h4>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                No healthcare providers currently have active authorization to view your records. You can grant access for an upcoming consultation above.
              </p>
            </div>
          ) : (
            activeConsents.map((con) => (
              <div
                key={con.id}
                id={`active-consent-card-${con.id}`}
                className="p-4 bg-slate-50/80 hover:bg-slate-50 border border-slate-200 rounded-2xl space-y-3 transition"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3 text-emerald-600" />
                        ACTIVE CONSENT
                      </span>
                      {con.doctorName && (
                        <span className="text-[11px] text-slate-600 font-medium">
                          Dr. {con.doctorName} {con.doctorRegistration ? `(${con.doctorRegistration})` : ''}
                        </span>
                      )}
                    </div>
                    <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                      <Building2 className="w-4 h-4 text-blue-600 shrink-0" />
                      <span>{con.requestedByHospital}</span>
                    </h4>
                  </div>

                  <button
                    id={`revoke-consent-btn-${con.id}`}
                    onClick={() => handleRevoke(con.id)}
                    disabled={actionLoadingId === con.id}
                    className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold rounded-xl transition flex items-center gap-1 cursor-pointer self-start sm:self-center shrink-0 disabled:opacity-50"
                  >
                    {actionLoadingId === con.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5 text-rose-600" />
                    )}
                    <span>Revoke Access</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs bg-white p-3 rounded-xl border border-slate-200/80">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Purpose:</span>
                    <p className="text-slate-800 font-medium">{con.purpose}</p>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Expires:</span>
                    <p className="text-slate-800 font-mono text-[11px] font-semibold">
                      {new Date(con.expiresAt).toLocaleString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600">
                  <span className="text-slate-400 font-medium">Permitted Records:</span>
                  {con.recordsShared.map((recType, i) => (
                    <span key={i} className="bg-slate-100 text-slate-700 font-semibold px-2 py-0.5 rounded capitalize">
                      {recType.replace('-', ' ')}
                    </span>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB CONTENT: PENDING REQUESTS */}
      {filterTab === 'pending' && (
        <div className="space-y-3">
          {pendingConsents.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-300">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
              <h4 className="font-bold text-slate-800 text-sm">No Pending Requests</h4>
              <p className="text-xs text-slate-500 mt-1">
                You have addressed all consent requests from healthcare institutions.
              </p>
            </div>
          ) : (
            pendingConsents.map((con) => (
              <div
                key={con.id}
                id={`pending-consent-card-${con.id}`}
                className="p-4 bg-amber-50/60 border-2 border-amber-300/80 rounded-2xl space-y-3 transition"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="bg-amber-600 text-white text-[10px] font-black px-2 py-0.5 rounded uppercase flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        PENDING AUTHORIZATION
                      </span>
                      <span className="text-[11px] text-amber-900 font-mono">
                        Requested: {con.requestedAt ? new Date(con.requestedAt).toLocaleDateString('en-IN') : 'Recent'}
                      </span>
                    </div>
                    <h4 className="font-bold text-slate-900 text-base mt-1 flex items-center gap-1.5">
                      <Building2 className="w-4 h-4 text-blue-600 shrink-0" />
                      <span>{con.requestedByHospital}</span>
                    </h4>
                    {con.doctorName && (
                      <p className="text-xs text-slate-600">
                        Attending Doctor: <strong>Dr. {con.doctorName}</strong> {con.doctorRegistration ? `(Reg #${con.doctorRegistration})` : ''}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
                    <button
                      id={`reject-consent-btn-${con.id}`}
                      onClick={() => handleReject(con.id)}
                      disabled={actionLoadingId === con.id}
                      className="px-3.5 py-1.5 bg-white hover:bg-rose-50 text-rose-700 border border-rose-300 text-xs font-bold rounded-xl transition cursor-pointer disabled:opacity-50"
                    >
                      Reject
                    </button>
                    <button
                      id={`approve-consent-btn-${con.id}`}
                      onClick={() => handleApprove(con.id)}
                      disabled={actionLoadingId === con.id}
                      className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-xs transition flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      {actionLoadingId === con.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      <span>Authorize Access</span>
                    </button>
                  </div>
                </div>

                <div className="p-3 bg-white rounded-xl border border-amber-200 text-xs space-y-1.5">
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-bold">Stated Purpose:</span>
                    <p className="text-slate-800 font-medium">{con.purpose}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100">
                    <span className="text-slate-400 text-[10px] font-bold uppercase">Requested Data Scope:</span>
                    {con.recordsShared.map((recType, i) => (
                      <span key={i} className="bg-slate-100 text-slate-700 text-[11px] font-semibold px-2 py-0.5 rounded capitalize">
                        {recType.replace('-', ' ')}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB CONTENT: CONSENT HISTORY */}
      {filterTab === 'history' && (
        <div className="space-y-3">
          {historyConsents.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-300">
              <FileText className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="text-xs text-slate-500">No expired or revoked consents found in history log.</p>
            </div>
          ) : (
            historyConsents.map((con) => (
              <div
                key={con.id}
                className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs opacity-80"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                        con.status === 'Revoked'
                          ? 'bg-rose-100 text-rose-800'
                          : con.status === 'Rejected'
                          ? 'bg-slate-200 text-slate-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {con.status}
                    </span>
                    <strong className="text-slate-800">{con.requestedByHospital}</strong>
                  </div>
                  <p className="text-slate-600 mt-0.5">{con.purpose}</p>
                </div>
                <div className="text-slate-500 font-mono text-[11px] text-right">
                  Expires/Ended: {new Date(con.expiresAt).toLocaleDateString('en-IN')}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* PROACTIVE GRANT MODAL */}
      {isGrantModalOpen && (
        <div
          id="patient-grant-consent-modal-backdrop"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto"
          onClick={() => setIsGrantModalOpen(false)}
        >
          <div
            id="patient-grant-consent-modal-container"
            className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-slate-900 text-white p-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base">Grant New Hospital Consent</h3>
                  <p className="text-xs text-slate-400">Pre-authorize a healthcare facility to access your vault</p>
                </div>
              </div>
              <button
                onClick={() => setIsGrantModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleGrantConsentSubmit} className="p-6 space-y-4 text-xs">
              {/* Select Hospital */}
              <div>
                <label className="font-bold text-slate-700 block mb-1">Empanelled Healthcare Facility</label>
                <select
                  id="grant-hospital-select"
                  value={selectedHospitalId}
                  onChange={(e) => setSelectedHospitalId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
                >
                  {MOCK_HOSPITALS.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name} ({h.city} • {h.type})
                    </option>
                  ))}
                </select>
              </div>

              {/* Doctor Details */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Doctor / Clinician Name</label>
                  <input
                    id="grant-doctor-name-input"
                    type="text"
                    value={doctorName}
                    onChange={(e) => setDoctorName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none"
                    placeholder="e.g. Dr. Rajesh Verma"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Registration # (Optional)</label>
                  <input
                    id="grant-doctor-reg-input"
                    type="text"
                    value={doctorReg}
                    onChange={(e) => setDoctorReg(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none"
                    placeholder="e.g. DMC-49210"
                  />
                </div>
              </div>

              {/* Purpose */}
              <div>
                <label className="font-bold text-slate-700 block mb-1">Purpose of Clinical Access</label>
                <input
                  id="grant-purpose-input"
                  type="text"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none"
                  placeholder="e.g. Cardiology OPD Follow-up & Lab Evaluation"
                  required
                />
              </div>

              {/* Scope of Records */}
              <div>
                <label className="font-bold text-slate-700 block mb-1.5">Permitted Health Record Types</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'lab-report', label: 'Laboratory Diagnostic Reports' },
                    { id: 'prescription', label: 'Prescription & Meds' },
                    { id: 'consultation-note', label: 'Doctor Consultation Notes' },
                    { id: 'imaging-radiology', label: 'Radiology / X-Ray / CT' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleRecordType(item.id)}
                      className={`p-2.5 rounded-xl border text-left transition flex items-center gap-2 cursor-pointer ${
                        selectedRecords.includes(item.id)
                          ? 'border-blue-600 bg-blue-50/80 text-blue-900 font-bold'
                          : 'border-slate-200 bg-slate-50 text-slate-600'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedRecords.includes(item.id)}
                        onChange={() => {}}
                        className="rounded text-blue-600"
                      />
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Validity Duration */}
              <div>
                <label className="font-bold text-slate-700 block mb-1.5">Authorization Duration</label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: '24h', label: '24 Hours' },
                    { id: '3d', label: '3 Days' },
                    { id: '7d', label: '7 Days' },
                    { id: '30d', label: '30 Days' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDurationOption(opt.id)}
                      className={`py-2 px-1 text-center rounded-xl border font-bold transition cursor-pointer ${
                        durationOption === opt.id
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Disclaimer */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-500">
                <strong>ABDM Security Notice: </strong>
                You can instantly revoke this consent at any point directly from this dashboard before the expiry time.
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsGrantModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  id="grant-consent-confirm-btn"
                  type="submit"
                  disabled={isSubmittingGrant}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-md transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isSubmittingGrant ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ShieldCheck className="w-4 h-4" />
                  )}
                  <span>Authorize & Grant Consent</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
