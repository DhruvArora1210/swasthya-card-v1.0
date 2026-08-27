import React from 'react';
import { Play, CheckCircle2, ChevronRight, Sparkles, AlertTriangle, ShieldCheck, FileText, Award } from 'lucide-react';
import { RoleView } from '../types';

interface GuidedDemoBarProps {
  currentStep: number;
  onSetStep: (step: number) => void;
  onNavigateRole: (role: RoleView) => void;
  onOpenEmergencyModal: () => void;
  onOpenUploadModal?: () => void;
}

export const DEMO_STEPS = [
  {
    step: 1,
    title: '1. Patient Dashboard',
    shortDesc: 'View Swasthya Wellness Indicator & ABHA Identity (Demo)',
    role: 'patient' as RoleView,
    actionLabel: 'Open Patient View',
  },
  {
    step: 2,
    title: '2. Display Emergency QR',
    shortDesc: 'Generates secure, minimal emergency token',
    role: 'patient' as RoleView,
    actionLabel: 'Show Emergency QR',
  },
  {
    step: 3,
    title: '3. Hospital Scans QR',
    shortDesc: 'ED Clinician / Paramedic breaks glass (Demo)',
    role: 'hospital-portal' as RoleView,
    actionLabel: 'Go to Hospital Scanner',
  },
  {
    step: 4,
    title: '4. Break-Glass Profile',
    shortDesc: 'Fast 3-sec triage view with zero diagnostic record leaks',
    role: 'emergency-responder' as RoleView,
    actionLabel: 'View Emergency Triage',
  },
  {
    step: 5,
    title: '5. Upload Medical Report',
    shortDesc: 'Hospital submits diagnostic lab report (Demo)',
    role: 'hospital-portal' as RoleView,
    actionLabel: 'Open Report Uploader',
  },
  {
    step: 6,
    title: '6. AI Structured Extraction',
    shortDesc: 'Gemini structures vitals & plain-language summary',
    role: 'hospital-portal' as RoleView,
    actionLabel: 'Run AI Extraction',
  },
  {
    step: 7,
    title: '7. Patient Record Updated',
    shortDesc: 'Patient reviews verified report & educational AI summary',
    role: 'patient' as RoleView,
    actionLabel: 'View Patient Record',
  },
  {
    step: 8,
    title: '8. Scheme Match Engine',
    shortDesc: 'Deterministic rules check PM-JAY & RVY eligibility (Prototype)',
    role: 'schemes-engine' as RoleView,
    actionLabel: 'Check Scheme Eligibility',
  },
  {
    step: 9,
    title: '9. Local Health Alert',
    shortDesc: 'Surveillance alert prototype triggers for patient PIN code',
    role: 'health-alerts' as RoleView,
    actionLabel: 'View PIN Code Alert',
  },
  {
    step: 10,
    title: '10. Medicine & Jan Aushadhi',
    shortDesc: 'Price comparison & nearby PMBJP pharmacy stock finder',
    role: 'medicine-locator' as RoleView,
    actionLabel: 'Open Medicine Locator',
  },
  {
    step: 11,
    title: '11. Health Intelligence Layer',
    shortDesc: 'Privacy-preserving research & k-anonymity analytics (Step 9)',
    role: 'health-intelligence' as RoleView,
    actionLabel: 'Open Health Intelligence',
  },
];

export const GuidedDemoBar: React.FC<GuidedDemoBarProps> = ({
  currentStep,
  onSetStep,
  onNavigateRole,
  onOpenEmergencyModal,
}) => {
  const currentStepData = DEMO_STEPS[currentStep - 1] || DEMO_STEPS[0];

  const handleExecuteStep = (stepNum: number) => {
    onSetStep(stepNum);
    const step = DEMO_STEPS[stepNum - 1];
    if (step) {
      onNavigateRole(step.role);
      if (stepNum === 2) {
        onOpenEmergencyModal();
      }
    }
  };

  const handleNext = () => {
    const next = currentStep >= DEMO_STEPS.length ? 1 : currentStep + 1;
    handleExecuteStep(next);
  };

  return (
    <div id="guided-demo-bar" className="bg-slate-900 text-slate-100 border-b border-slate-800 shadow-md">
      <div className="max-w-7xl mx-auto px-4 py-2.5 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2.5">
          {/* Left Title & Status */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-teal-500/20 text-teal-300 text-xs font-semibold uppercase tracking-wider border border-teal-500/30">
              <Sparkles className="w-3.5 h-3.5" /> Hackathon Demo Story
            </span>
            <div className="text-xs text-slate-300">
              <span className="font-semibold text-white">Step {currentStep} of {DEMO_STEPS.length}:</span>{' '}
              <span className="text-teal-200">{currentStepData.title}</span> — {currentStepData.shortDesc}
            </div>
          </div>

          {/* Right step buttons and Next trigger */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-thin">
            <div className="flex items-center gap-1 bg-slate-800/80 p-1 rounded-lg border border-slate-700">
              {DEMO_STEPS.map((s) => {
                const isActive = s.step === currentStep;
                const isCompleted = s.step < currentStep;
                return (
                  <button
                    key={s.step}
                    id={`demo-step-btn-${s.step}`}
                    onClick={() => handleExecuteStep(s.step)}
                    title={`${s.title}: ${s.shortDesc}`}
                    className={`w-7 h-7 rounded text-xs font-bold transition-all flex items-center justify-center ${
                      isActive
                        ? 'bg-blue-600 text-white shadow ring-2 ring-blue-400'
                        : isCompleted
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/50 hover:bg-emerald-900'
                        : 'text-slate-400 hover:text-white hover:bg-slate-700'
                    }`}
                  >
                    {isCompleted ? <CheckCircle2 className="w-3.5 h-3.5" /> : s.step}
                  </button>
                );
              })}
            </div>

            <button
              id="demo-next-step-btn"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-md shadow transition shrink-0 cursor-pointer"
            >
              <span>{currentStep === DEMO_STEPS.length ? 'Restart Demo' : 'Next Step'}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
