import React, { useState, useEffect } from 'react';
import {
  Shield,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Lock,
  RefreshCw,
  Info,
  Check,
  X,
  Sparkles,
  Database,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';
import { AuthService } from '../services/authService';
import { ResearchConsent, ResearchConsentStatus } from '../types';

interface ResearchConsentCardProps {
  onNavigateToIntelligence?: () => void;
  language?: 'en' | 'hi';
}

const CATEGORY_LABELS: Record<string, { title: string; desc: string }> = {
  disease_conditions: {
    title: 'Disease & Diagnostic Categories',
    desc: 'Aggregated disease classification (e.g., Dengue, Type 2 Diabetes, Hypertension).',
  },
  treatments_prescriptions: {
    title: 'Standard Treatment Regimens',
    desc: 'Generalized therapeutic class (e.g., Metformin Monotherapy, Oral Hydration).',
  },
  clinical_outcomes: {
    title: 'Recorded Clinical Outcome Status',
    desc: 'Observational recovery markers (Improved, Stabilized, Unresponsive).',
  },
  laboratory_results: {
    title: 'Quantitative Diagnostic Markers',
    desc: 'Out-of-range flag summaries and vital status indicators without personal identifiers.',
  },
  adverse_events: {
    title: 'Adverse Drug Reaction Signals',
    desc: 'Anonymized medication safety signals for national pharmacovigilance.',
  },
};

export const ResearchConsentCard: React.FC<ResearchConsentCardProps> = ({
  onNavigateToIntelligence,
  language = 'en',
}) => {
  const [consent, setConsent] = useState<ResearchConsent | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [isManageModalOpen, setIsManageModalOpen] = useState<boolean>(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([
    'disease_conditions',
    'treatments_prescriptions',
    'clinical_outcomes',
    'laboratory_results',
    'adverse_events',
  ]);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const isHindi = language === 'hi';

  const fetchConsent = async () => {
    try {
      setIsLoading(true);
      const res = await AuthService.getResearchConsent();
      if (res && res.consent) {
        setConsent(res.consent);
        if (res.consent.permittedCategories && res.consent.permittedCategories.length > 0) {
          setSelectedCategories(res.consent.permittedCategories);
        }
      }
    } catch (e: any) {
      console.warn('Research consent load notice:', e?.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchConsent();
  }, []);

  const handleUpdateStatus = async (
    newStatus: ResearchConsentStatus,
    categoriesToSave: string[] = selectedCategories
  ) => {
    try {
      setIsUpdating(true);
      setFeedbackMsg(null);
      const res = await AuthService.updateResearchConsent(newStatus, categoriesToSave);
      setConsent(res.consent);
      setIsManageModalOpen(false);
      setFeedbackMsg({
        type: 'success',
        text:
          newStatus === 'OPTED_IN'
            ? isHindi
              ? 'अनुसंधान सहमति सफलतापूर्वक सक्रिय की गई। आपकी गोपनीयता सुरक्षित है।'
              : 'Research participation active. Thank you for contributing to Indian public health intelligence.'
            : newStatus === 'WITHDRAWN'
            ? isHindi
              ? 'अनुसंधान सहमति वापस ली गई। भविष्य का डेटा शामिल नहीं होगा।'
              : 'Research participation withdrawn. Future clinical data ingestion is stopped.'
            : 'Research consent updated.',
      });
      setTimeout(() => setFeedbackMsg(null), 5000);
    } catch (e: any) {
      setFeedbackMsg({
        type: 'error',
        text: e.message || 'Failed to update research consent',
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const toggleCategory = (key: string) => {
    if (selectedCategories.includes(key)) {
      if (selectedCategories.length === 1) return; // keep at least one if opted in
      setSelectedCategories(selectedCategories.filter((c) => c !== key));
    } else {
      setSelectedCategories([...selectedCategories, key]);
    }
  };

  const isOptedIn = consent?.status === 'OPTED_IN';
  const isWithdrawn = consent?.status === 'WITHDRAWN';

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-600 shrink-0">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-base text-slate-900">
                {isHindi ? 'सार्वजनिक स्वास्थ्य अनुसंधान एवं आसूचना' : 'Public Health Research & Intelligence Contribution'}
              </h3>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
                ABDM Privacy Layer
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Citizen-controlled, privacy-preserving research participation layer (ICMR & MoHFW aligned).
            </p>
          </div>
        </div>

        {/* Status Badge */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          {isLoading ? (
            <span className="text-xs text-slate-400">Checking status...</span>
          ) : isOptedIn ? (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
              <ShieldCheck className="w-3.5 h-3.5 mr-1 text-emerald-600" />
              OPTED IN (Active Contributor)
            </span>
          ) : isWithdrawn ? (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
              <AlertTriangle className="w-3.5 h-3.5 mr-1 text-amber-600" />
              CONSENT WITHDRAWN
            </span>
          ) : (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-300">
              <Lock className="w-3.5 h-3.5 mr-1 text-slate-500" />
              OPTED OUT
            </span>
          )}
        </div>
      </div>

      {/* Feedback Message */}
      {feedbackMsg && (
        <div
          className={`p-3.5 rounded-xl text-xs flex items-center justify-between shadow-xs ${
            feedbackMsg.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedbackMsg.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            )}
            <span>{feedbackMsg.text}</span>
          </div>
          <button onClick={() => setFeedbackMsg(null)} className="text-slate-400 hover:text-slate-600">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Informational & Controls Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* Explanation Section */}
        <div className="md:col-span-8 space-y-3">
          <div className="text-xs text-slate-700 leading-relaxed">
            By opting into the National Health Intelligence Layer, your clinical health trends help Indian medical researchers and epidemiologists track disease outbreaks (e.g. Dengue, Hepatitis) and evaluate population treatment patterns.
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
            <div className="bg-emerald-50/60 border border-emerald-200/60 rounded-xl p-2.5 space-y-1">
              <div className="font-bold text-emerald-900 flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                What IS Contributed (De-identified)
              </div>
              <ul className="text-emerald-800 space-y-0.5 list-disc list-inside">
                <li>Generalized Disease Categories</li>
                <li>Standard Treatment Protocols</li>
                <li>Broad Age Band (e.g. 30-49 yrs)</li>
                <li>State Jurisdiction (e.g. Delhi NCR)</li>
              </ul>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 space-y-1">
              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-rose-600" />
                What is NEVER Shared
              </div>
              <ul className="text-slate-600 space-y-0.5 list-disc list-inside">
                <li>Your Full Name or ABHA ID</li>
                <li>Phone, Email & Street Address</li>
                <li>Raw PDF Reports & Doctor Notes</li>
                <li>Subgroups with fewer than 10 records</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Action Buttons Box */}
        <div className="md:col-span-4 bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-2.5 flex flex-col justify-center">
          {isOptedIn ? (
            <>
              <button
                onClick={() => setIsManageModalOpen(true)}
                disabled={isUpdating}
                className="w-full py-2.5 px-3 bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-xs disabled:opacity-50"
              >
                <ShieldCheck className="w-4 h-4" />
                Manage Permitted Categories
              </button>

              <button
                onClick={() => handleUpdateStatus('WITHDRAWN')}
                disabled={isUpdating}
                className="w-full py-2 px-3 bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 font-semibold text-xs rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                Withdraw Research Consent
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setIsManageModalOpen(true)}
                disabled={isUpdating}
                className="w-full py-2.5 px-3 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-50"
              >
                <Shield className="w-4 h-4" />
                Opt In to Health Research
              </button>

              <p className="text-[10px] text-slate-500 text-center leading-tight">
                You retain full sovereign control and may withdraw at any time.
              </p>
            </>
          )}

          {onNavigateToIntelligence && (
            <button
              onClick={onNavigateToIntelligence}
              className="w-full pt-1 text-[11px] text-teal-700 hover:text-teal-900 font-medium flex items-center justify-center gap-1 transition"
            >
              <span>View Government Intelligence Dashboard</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Modal: Category Management Dialog */}
      {isManageModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900">
                    Granular Research Consent Permissions
                  </h4>
                  <p className="text-[10px] text-slate-500">Select which clinical categories you choose to contribute</p>
                </div>
              </div>
              <button
                onClick={() => setIsManageModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Category Checkboxes */}
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {Object.entries(CATEGORY_LABELS).map(([key, info]) => {
                const isChecked = selectedCategories.includes(key);
                return (
                  <div
                    key={key}
                    onClick={() => toggleCategory(key)}
                    className={`p-3 rounded-2xl border transition cursor-pointer flex items-start gap-3 ${
                      isChecked
                        ? 'bg-teal-50/50 border-teal-200'
                        : 'bg-slate-50 border-slate-200 opacity-70'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => {}}
                      className="mt-0.5 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                    />
                    <div className="space-y-0.5">
                      <div className="text-xs font-bold text-slate-800">{info.title}</div>
                      <div className="text-[11px] text-slate-500 leading-snug">{info.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Privacy Notice */}
            <div className="p-3 bg-slate-50 rounded-2xl text-[11px] text-slate-600 border border-slate-200/80 leading-relaxed flex items-start gap-2">
              <Info className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
              <span>
                All contributed records undergo automated server-side privacy transformation before entering the aggregate research repository. Your direct identifiers are never ingested into the research database.
              </span>
            </div>

            {/* Modal Buttons */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setIsManageModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition"
              >
                Cancel
              </button>
              <button
                onClick={() => handleUpdateStatus('OPTED_IN', selectedCategories)}
                disabled={isUpdating || selectedCategories.length === 0}
                className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl transition shadow-sm flex items-center gap-1.5 disabled:opacity-50"
              >
                {isUpdating ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                Confirm & Save Consent
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
