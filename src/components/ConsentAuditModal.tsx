import React, { useState, useEffect } from 'react';
import {
  X,
  History,
  ShieldCheck,
  AlertTriangle,
  Lock,
  Calendar,
  Building2,
  Clock,
  UserCheck,
  CheckCircle2,
  AlertOctagon,
  ShieldAlert,
  Info,
  RefreshCw,
  Ban,
  Globe,
  Smartphone
} from 'lucide-react';
import { Patient, EmergencyAccessLog, ConsentRecord } from '../types';
import { fetchPatientAuditLogs } from '../services/emergencyService';

interface ConsentAuditModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: Patient;
  emergencyLogs?: EmergencyAccessLog[];
  consents: ConsentRecord[];
  onRevokeConsent?: (consentId: string) => void;
}

export const ConsentAuditModal: React.FC<ConsentAuditModalProps> = ({
  isOpen,
  onClose,
  patient,
  emergencyLogs: propLogs,
  consents,
  onRevokeConsent,
}) => {
  const [activeTab, setActiveTab] = useState<'emergency-logs' | 'consents'>('emergency-logs');
  const [liveLogs, setLiveLogs] = useState<EmergencyAccessLog[]>(propLogs || []);
  const [isLoadingLogs, setIsLoadingLogs] = useState<boolean>(false);

  const loadRealAuditLogs = async () => {
    try {
      setIsLoadingLogs(true);
      const res = await fetchPatientAuditLogs(patient.id);
      if (res.success && res.logs) {
        setLiveLogs(res.logs);
      }
    } catch (e) {
      console.warn('Could not fetch server audit logs, using local fallback:', e);
      if (propLogs) setLiveLogs(propLogs);
    } finally {
      setIsLoadingLogs(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadRealAuditLogs();
    }
  }, [isOpen, patient.id]);

  if (!isOpen) return null;

  return (
    <div
      id="consent-audit-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <div
        id="consent-audit-modal-container"
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl overflow-hidden my-6 transition-all animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-400 shrink-0">
              <History className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-lg leading-snug">ABDM Consent & Access Audit Trail</h3>
                <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-400/30">
                  Persistent Ledger
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Patient-controlled visibility of all break-glass emergency scans and clinical consent authorizations.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadRealAuditLogs}
              title="Refresh Audit Records"
              className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition cursor-pointer shrink-0"
            >
              <RefreshCw className={`w-4 h-4 ${isLoadingLogs ? 'animate-spin' : ''}`} />
            </button>
            <button
              id="audit-modal-close-btn"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="bg-slate-100 border-b border-slate-200 px-6 pt-2 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <button
              id="audit-tab-emergency-logs-btn"
              onClick={() => setActiveTab('emergency-logs')}
              className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'emergency-logs'
                  ? 'border-rose-600 text-rose-700 bg-white rounded-t-lg shadow-xs'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldAlert className="w-4 h-4 text-rose-600" />
              <span>Emergency Break-Glass Scans ({liveLogs.length})</span>
            </button>

            <button
              id="audit-tab-consents-btn"
              onClick={() => setActiveTab('consents')}
              className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'consents'
                  ? 'border-blue-600 text-blue-700 bg-white rounded-t-lg shadow-xs'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserCheck className="w-4 h-4 text-blue-600" />
              <span>Hospital Consent Grants ({consents.length})</span>
            </button>
          </div>

          <span className="text-[11px] text-slate-500 font-mono hidden sm:inline-block">
            ABHA: {patient.abhaId}
          </span>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {/* TAB 1: EMERGENCY LOGS */}
          {activeTab === 'emergency-logs' && (
            <div className="space-y-4">
              <div className="bg-rose-50 border border-rose-200 rounded-xl p-3.5 flex items-start gap-3 text-xs text-rose-900">
                <ShieldAlert className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" />
                <div>
                  <span className="font-bold text-rose-950">Break-Glass Security & Access Logging:</span>
                  <p className="text-rose-800 mt-0.5">
                    Every emergency QR scan creates a persistent audit record. First responders receive only critical
                    triage indicators; full records remain private.
                  </p>
                </div>
              </div>

              {liveLogs.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 rounded-xl border border-slate-200 text-slate-500 text-xs">
                  No emergency break-glass scans recorded for this patient yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {liveLogs.map((log) => {
                    const isSuccess = log.status === 'SUCCESS' || log.status === undefined;
                    const isRevoked = log.status === 'FAILED_REVOKED';
                    const isExpired = log.status === 'FAILED_EXPIRED';

                    return (
                      <div
                        key={log.id}
                        className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5 hover:border-slate-300 transition"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="bg-rose-100 text-rose-800 text-[10px] font-black px-2 py-0.5 rounded uppercase">
                              {log.accessedByRole || 'Emergency Clinician'}
                            </span>
                            <span className="font-bold text-slate-900 text-sm">{log.facilityOrUnit || 'Emergency Triage Unit'}</span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase ${
                              isSuccess
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                : isRevoked
                                ? 'bg-rose-100 text-rose-800 border border-rose-300'
                                : 'bg-amber-100 text-amber-800 border border-amber-300'
                            }`}>
                              {isSuccess ? '✓ Result: Success' : isRevoked ? '✗ Result: Blocked (Revoked)' : '✗ Result: Blocked (Expired)'}
                            </span>
                            <span className="text-xs text-slate-500 font-mono flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-slate-400" />
                              {new Date(log.timestamp).toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700 bg-white p-2.5 rounded-lg border border-slate-200">
                          <div>
                            <span className="text-slate-400 block text-[11px]">Access Type:</span>
                            <strong className="font-mono text-slate-900">EMERGENCY_QR</strong>
                          </div>
                          <div>
                            <span className="text-slate-400 block text-[11px]">Information Accessed:</span>
                            <strong className="text-slate-900">
                              {log.dataExposedLevel || 'Emergency Critical Profile (Minimal Disclosure)'}
                            </strong>
                          </div>
                        </div>

                        <p className="text-xs text-slate-600">
                          <strong>Reason for Access:</strong> {log.reasonForAccess || log.reason || 'Emergency Resuscitation & Triage'}
                        </p>

                        <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-200">
                          <span className="font-mono">Log ID: {log.id}</span>
                          <div className="flex items-center gap-3">
                            {log.clientIp && (
                              <span className="flex items-center gap-1">
                                <Globe className="w-3 h-3 text-slate-400" />
                                {log.clientIp}
                              </span>
                            )}
                            <span className="text-emerald-700 font-medium font-semibold flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              Audit Recorded
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: HOSPITAL CONSENT GRANTS */}
          {activeTab === 'consents' && (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-3.5 flex items-start gap-3 text-xs text-blue-900">
                <Info className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                <p>
                  You hold full sovereign control over your ABDM health locker. You can grant or revoke healthcare provider
                  access at any time.
                </p>
              </div>

              <div className="space-y-3">
                {consents.map((con) => (
                  <div
                    key={con.id}
                    className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5 hover:border-slate-300 transition"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-blue-600" />
                        <span className="font-bold text-slate-900 text-sm">{con.requestedByHospital}</span>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                          con.status === 'Active'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {con.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
                      <div>
                        <span className="text-slate-400 block text-[11px]">Purpose:</span>
                        <strong className="text-slate-800">{con.purpose}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[11px]">Valid Until:</span>
                        <strong className="text-slate-800">{new Date(con.expiresAt).toLocaleDateString('en-IN')}</strong>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs">
                      <span className="text-slate-500">Shared Records: {con.recordsShared.join(', ')}</span>
                      {con.status === 'Active' && onRevokeConsent && (
                        <button
                          id={`revoke-consent-${con.id}-btn`}
                          onClick={() => onRevokeConsent(con.id)}
                          className="text-rose-600 hover:text-rose-700 font-bold hover:underline cursor-pointer"
                        >
                          Revoke Access
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 shrink-0">
          <span>ABDM Security Gateway ID: IN-NDHM-SEC-9912</span>
          <button
            id="audit-modal-footer-close-btn"
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-lg transition cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
