import React from 'react';
import {
  X,
  Info,
  ShieldCheck,
  Building2,
  Lock,
  Sparkles,
  Layers,
  FileCheck2,
  Radio,
  ExternalLink,
  CheckCircle2
} from 'lucide-react';

interface DemoInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DemoInfoModal: React.FC<DemoInfoModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      id="demo-info-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <div
        id="demo-info-modal-container"
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden my-6 transition-all animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-400 shrink-0">
              <Info className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-lg leading-snug">Swasthya Card Prototype Architecture</h3>
                <span className="bg-amber-500/20 text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded border border-amber-400/30 uppercase">
                  Hackathon MVP
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Transparency notes for Government of India / Smart India Hackathon jury review.
              </p>
            </div>
          </div>

          <button
            id="demo-info-close-btn"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-slate-700 text-xs leading-relaxed flex-1">
          {/* Key Principle 1: ABDM Architecture Compatibility */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              <span>1. ABDM-Compatible Architecture (Prototype Sandboxed)</span>
            </div>
            <p>
              Swasthya Card is an <strong>adoption and intelligence layer</strong> designed to work seamlessly on top of India's
              Ayushman Bharat Digital Mission (ABDM). It adopts the national 14-digit ABHA schema, FHIR-compliant diagnostic record
              payloads, and M1/M2/M3 milestone workflows. For this presentation prototype, data is simulated in an offline-safe sandbox.
            </p>
          </div>

          {/* Key Principle 2: Fictional Data Transparency */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
              <Building2 className="w-4 h-4 text-emerald-600" />
              <span>2. Fictional Demo Institutions, Clinicians & ABHA IDs</span>
            </div>
            <p>
              All hospitals (e.g. <em>"National Apex Hospital — DEMO"</em>, <em>"CityCare Hospital — DEMO"</em>), medical practitioners,
              diagnostic reports, and patient records are synthetic test fixtures. ABHA IDs are formatted as <code>DEMO-XXXX-XXXX-XXXX</code> to
              prevent any confusion with live citizens.
            </p>
          </div>

          {/* Key Principle 3: Emergency QR Security & Minimal Disclosure */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
              <Lock className="w-4 h-4 text-rose-600" />
              <span>3. Emergency QR Token & Minimal Disclosure</span>
            </div>
            <p>
              The Emergency QR code <strong>never</strong> stores raw diagnostic PDFs or full medical histories on the physical card.
              Instead, it encodes a secure, time-limited break-glass token that opens a minimal triage view (Blood Group, Fatal Drug Allergies,
              Implants, Emergency Contact) with mandatory ABDM audit logging.
            </p>
          </div>

          {/* Key Principle 4: Deterministic Scheme Matching */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
              <FileCheck2 className="w-4 h-4 text-amber-600" />
              <span>4. 100% Deterministic Government Scheme Rules</span>
            </div>
            <p>
              Government welfare eligibility (PM-JAY, Rashtriya Vayoshri Yojana, State Chiranjeevi covers) is computed using
              <strong> rule-based Boolean logic</strong>, completely eliminating AI hallucinations in statutory benefit calculations.
            </p>
          </div>

          {/* Key Principle 5: AI Medical Summary Boundaries */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <span>5. AI Summaries: Educational Only, Never Diagnosis</span>
            </div>
            <p>
              The integrated Gemini 3.7 Flash AI engine provides plain-language bilingual translations and structured vital extraction
              for patient health literacy. It is strictly constrained by guardrails: <strong>the AI never claims to diagnose diseases</strong>,
              and all summaries reinforce consulting registered clinicians.
            </p>
          </div>

          {/* Technology Stack Footnote */}
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-between text-[11px] text-blue-900">
            <span>Built with: React 19, TypeScript, Tailwind CSS, Lucide, Gemini 3.7 API</span>
            <span className="font-mono font-bold">Smart India Hackathon</span>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 shrink-0">
          <span>Prototype Version: 2.4-SIH-DEMO</span>
          <button
            id="demo-info-done-btn"
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-lg transition cursor-pointer"
          >
            Understood
          </button>
        </div>
      </div>
    </div>
  );
};
