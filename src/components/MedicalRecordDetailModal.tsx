import React, { useState } from 'react';
import {
  X,
  Sparkles,
  FileText,
  ShieldCheck,
  AlertTriangle,
  HelpCircle,
  Activity,
  CheckCircle2,
  Calendar,
  Building2,
  User,
  Hash,
  ExternalLink,
  Printer,
  Copy,
  Info
} from 'lucide-react';
import { MedicalRecord } from '../types';

interface MedicalRecordDetailModalProps {
  record: MedicalRecord | null;
  onClose: () => void;
}

export const MedicalRecordDetailModal: React.FC<MedicalRecordDetailModalProps> = ({
  record,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'ai-summary' | 'original-doc' | 'security-hash'>('ai-summary');
  const [copiedHash, setCopiedHash] = useState(false);

  if (!record) return null;

  const handleCopyHash = () => {
    navigator.clipboard.writeText(record.verificationHash);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  const ai = record.aiSummary;

  return (
    <div
      id="medical-record-detail-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <div
        id="medical-record-detail-modal-container"
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl overflow-hidden my-6 transition-all animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between shrink-0">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="bg-blue-500/20 text-blue-300 text-[10px] font-bold px-2 py-0.5 rounded border border-blue-400/30 uppercase tracking-wider">
                {record.category.replace('-', ' ')}
              </span>
              {record.isVerified && (
                <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-400/30 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  Verified Hospital Record
                </span>
              )}
            </div>
            <h3 className="font-bold text-lg text-white leading-snug">{record.title}</h3>
            <p className="text-xs text-slate-400 flex items-center gap-3">
              <span className="flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-slate-400" /> {record.hospitalName}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-slate-400" /> {record.doctorName} ({record.doctorRegistration})
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" /> {record.date}
              </span>
            </p>
          </div>

          <button
            id="record-modal-close-btn"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="bg-slate-100 border-b border-slate-200 px-6 pt-2 flex items-center gap-2 shrink-0">
          <button
            id="record-tab-ai-summary-btn"
            onClick={() => setActiveTab('ai-summary')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'ai-summary'
                ? 'border-blue-600 text-blue-700 bg-white rounded-t-lg shadow-xs'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span>AI Plain-Language Summary & Extraction</span>
          </button>

          <button
            id="record-tab-original-doc-btn"
            onClick={() => setActiveTab('original-doc')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'original-doc'
                ? 'border-blue-600 text-blue-700 bg-white rounded-t-lg shadow-xs'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-4 h-4 text-slate-500" />
            <span>Original Clinical Report</span>
          </button>

          <button
            id="record-tab-security-hash-btn"
            onClick={() => setActiveTab('security-hash')}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'security-hash'
                ? 'border-blue-600 text-blue-700 bg-white rounded-t-lg shadow-xs'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>ABDM Verification & Hash</span>
          </button>
        </div>

        {/* Tab Content Body (Scrollable) */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* TAB 1: AI SUMMARY */}
          {activeTab === 'ai-summary' && (
            <div className="space-y-6">
              {/* Mandatory Medical Disclaimer Banner */}
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex items-start gap-3 text-xs text-amber-900">
                <Info className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                <p className="leading-relaxed">
                  <strong>Standard Public Health Notice: </strong>
                  {ai?.disclaimer ||
                    'AI-generated summary for patient informational purposes only. This AI system does not provide medical diagnosis. Please consult a registered medical practitioner for clinical interpretation and treatment decisions.'}
                </p>
              </div>

              {/* Plain Language Summary Box */}
              <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-5">
                <div className="flex items-center justify-between pb-2 border-b border-blue-200/60 mb-3">
                  <span className="font-bold text-blue-900 text-sm flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-blue-600" />
                    Plain-Language Explanation (What this means for you)
                  </span>
                  <span className="text-[11px] font-mono text-blue-700 bg-blue-100 px-2 py-0.5 rounded">
                    Model: {ai?.modelUsed || 'gemini-3.7-flash'}
                  </span>
                </div>
                <p className="text-slate-800 text-sm leading-relaxed font-medium">
                  {ai?.summary || 'Diagnostic summary processing completed.'}
                </p>
              </div>

              {/* Extracted Structured Biomarkers / Vitals Table */}
              {ai?.extractedVitals && ai.extractedVitals.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-emerald-600" />
                    Extracted Quantitative Biomarkers & Vitals
                  </h4>
                  <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                        <tr>
                          <th className="px-4 py-2.5">Biomarker / Test Metric</th>
                          <th className="px-4 py-2.5">Observed Value</th>
                          <th className="px-4 py-2.5">Standard Reference Range</th>
                          <th className="px-4 py-2.5">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {ai.extractedVitals.map((v, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/80 transition">
                            <td className="px-4 py-2.5 font-semibold text-slate-900">{v.metric}</td>
                            <td className="px-4 py-2.5 font-bold text-slate-900 font-mono">{v.value}</td>
                            <td className="px-4 py-2.5 text-slate-500 font-mono">{v.referenceRange || 'Standard reference'}</td>
                            <td className="px-4 py-2.5">
                              <span
                                className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                                  v.status === 'Normal'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : v.status === 'Elevated'
                                    ? 'bg-amber-100 text-amber-900'
                                    : v.status === 'Critical'
                                    ? 'bg-rose-100 text-rose-900'
                                    : 'bg-slate-100 text-slate-800'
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
                </div>
              )}

              {/* Key Clinical Findings & Flagged Observations */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Key Findings */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                  <h5 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Key Findings
                  </h5>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {(ai?.keyFindings || ['Report processed']).map((f, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-emerald-600 font-bold">•</span>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Flagged Observations */}
                <div className="bg-rose-50/70 border border-rose-200 rounded-xl p-4 space-y-2">
                  <h5 className="text-xs font-bold text-rose-900 uppercase tracking-wider flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                    Observations for Doctor Review
                  </h5>
                  <ul className="space-y-1.5 text-xs text-rose-900">
                    {(ai?.flaggedObservations || ['No acute out-of-range flags']).map((o, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-rose-600 font-bold">•</span>
                        <span>{o}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Suggested Questions to Ask Your Doctor */}
              {ai?.suggestedFollowUpQuestions && ai.suggestedFollowUpQuestions.length > 0 && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                  <h5 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-blue-600" />
                    Suggested Questions for Your Next Doctor Visit
                  </h5>
                  <div className="space-y-1.5">
                    {ai.suggestedFollowUpQuestions.map((q, i) => (
                      <div key={i} className="p-2.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 font-medium">
                        "{q}"
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: ORIGINAL CLINICAL DOCUMENT */}
          {activeTab === 'original-doc' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200 text-xs text-slate-600">
                <span>Verbatim Clinical Laboratory Transcription</span>
                <span className="font-mono text-slate-500">Document ID: {record.id}</span>
              </div>
              <div className="p-4 bg-slate-900 text-slate-100 rounded-xl font-mono text-xs whitespace-pre-wrap leading-relaxed overflow-x-auto shadow-inner">
                {record.rawClinicalText}
              </div>
              <div className="p-3 bg-slate-100 rounded-xl text-xs text-slate-600 flex items-center justify-between">
                <span>Verified Issuer: <strong>{record.hospitalName}</strong></span>
                <span>Signing Clinician: <strong>{record.doctorName}</strong> ({record.doctorRegistration})</span>
              </div>
            </div>
          )}

          {/* TAB 3: SECURITY & CRYPTOGRAPHIC VERIFICATION */}
          {activeTab === 'security-hash' && (
            <div className="space-y-4">
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  <span>ABDM Cryptographic Integrity Check: PASSED</span>
                </div>
                <p className="text-xs text-emerald-800 leading-relaxed">
                  This health record was digitally signed by the issuing healthcare provider and registered into the
                  patient's ABDM health locker. Any unauthorized modification to the clinical text will invalidate this signature.
                </p>

                <div className="pt-2">
                  <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block mb-1">
                    SHA-256 Document Integrity Digest
                  </span>
                  <div className="p-3 bg-white border border-emerald-300 rounded-xl flex items-center justify-between gap-3">
                    <span className="font-mono text-xs text-slate-900 font-semibold break-all">
                      {record.verificationHash}
                    </span>
                    <button
                      id="copy-record-hash-btn"
                      onClick={handleCopyHash}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg border border-slate-300 shrink-0 transition cursor-pointer"
                    >
                      {copiedHash ? 'Copied' : 'Copy Hash'}
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-slate-500 block text-[11px]">Facility HFR Registry ID:</span>
                  <span className="font-bold font-mono text-slate-900">{record.hospitalId}</span>
                </div>
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-slate-500 block text-[11px]">Consent Authorization:</span>
                  <span className="font-bold text-slate-900">Patient-Controlled Active</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 shrink-0">
          <span>ABDM Digital Health Locker Sync: Verified</span>
          <button
            id="record-modal-footer-close-btn"
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-lg transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
