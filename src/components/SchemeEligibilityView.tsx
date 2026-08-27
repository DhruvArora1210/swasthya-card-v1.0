import React, { useState } from 'react';
import {
  FileCheck2,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Building2,
  ExternalLink,
  Sliders,
  Sparkles,
  Info,
  Layers,
  FileText,
  IndianRupee,
  Calendar,
  Users,
  Award
} from 'lucide-react';
import { Patient, GovernmentScheme, SchemeEligibilityResult } from '../types';
import { evaluatePatientSchemeEligibility } from '../services/schemeEngine';

interface SchemeEligibilityViewProps {
  patient: Patient;
  schemes: GovernmentScheme[];
  onUpdatePatientParam?: (updates: Partial<Patient>) => void;
}

export const SchemeEligibilityView: React.FC<SchemeEligibilityViewProps> = ({
  patient,
  schemes,
  onUpdatePatientParam,
}) => {
  // Interactive parameter sandbox state for real-time deterministic testing
  const [age, setAge] = useState(patient.age);
  const [income, setIncome] = useState(patient.householdIncomeAnnual);
  const [state, setState] = useState(patient.address.state);
  const [rationCard, setRationCard] = useState(patient.rationCardType);
  const [isDisability, setIsDisability] = useState(patient.disabilityStatus);
  const [gender, setGender] = useState(patient.gender);

  // Construct sandbox patient
  const sandboxPatient: Patient = {
    ...patient,
    age,
    householdIncomeAnnual: income,
    address: { ...patient.address, state },
    rationCardType: rationCard,
    disabilityStatus: isDisability,
    gender,
  };

  // Run deterministic evaluation
  const results = evaluatePatientSchemeEligibility(sandboxPatient, schemes);

  const eligibleCount = results.filter((r) => r.isEligible).length;

  return (
    <div id="scheme-eligibility-view" className="space-y-6 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-sm border border-slate-800 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-blue-500/20 text-blue-300 text-[10px] font-bold px-2.5 py-0.5 rounded border border-blue-400/30 uppercase tracking-wider">
              100% Deterministic Rule Engine
            </span>
            <span className="bg-amber-500/20 text-amber-300 text-[10px] font-bold px-2.5 py-0.5 rounded border border-amber-400/30 uppercase">
              Zero LLM Hallucination
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white mt-1.5">
            Government Health Scheme Matcher
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Evaluates socio-economic parameters deterministically against published Central & State health eligibility rules.
          </p>
        </div>

        <div className="bg-slate-800/90 border border-slate-700 rounded-2xl px-5 py-3 text-center shrink-0">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Eligible Matches</span>
          <span className="text-2xl font-black text-emerald-400">{eligibleCount} of {schemes.length}</span>
          <span className="block text-[10px] text-slate-400">Government Schemes</span>
        </div>
      </div>

      {/* Mandatory Disclaimer Banner */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-900">
        <Info className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
        <div>
          <strong className="text-amber-950 font-bold">Prototype Eligibility Assessment Notice: </strong>
          <span>
            Eligibility calculated here is for informational guidance based on verified sample rules. Final grant of benefits
            and cashless e-card generation is subject to physical verification at official government portals or Ayushman Mitra helpdesks.
          </span>
        </div>
      </div>

      {/* Interactive Socio-Economic Parameter Tuner (Sandbox) */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold text-sm text-slate-900">Socio-Economic & Household Parameters (Deterministic Inputs)</h3>
          </div>
          <span className="text-xs text-slate-500 font-medium">
            Test changes to see real-time rule engine recalculation
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          {/* Age */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
            <label className="font-bold text-slate-700 block">Beneficiary Age: {age} Years</label>
            <input
              id="scheme-age-slider"
              type="range"
              min={18}
              max={95}
              value={age}
              onChange={(e) => setAge(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
          </div>

          {/* Annual Household Income */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
            <label className="font-bold text-slate-700 block">
              Annual Household Income: ₹{income.toLocaleString('en-IN')}
            </label>
            <input
              id="scheme-income-slider"
              type="range"
              min={60000}
              max={800000}
              step={20000}
              value={income}
              onChange={(e) => setIncome(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
          </div>

          {/* State */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
            <label className="font-bold text-slate-700 block">State of Residence</label>
            <select
              id="scheme-state-select"
              value={state}
              onChange={(e) => setState(e.target.value)}
              aria-label="Select state of residence"
              className="w-full px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 cursor-pointer"
            >
              <option value="Delhi">Delhi (UT)</option>
              <option value="Rajasthan">Rajasthan</option>
              <option value="Maharashtra">Maharashtra</option>
              <option value="Karnataka">Karnataka</option>
              <option value="Uttar Pradesh">Uttar Pradesh</option>
            </select>
          </div>

          {/* Ration Card Type */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
            <label className="font-bold text-slate-700 block">Ration Card Category</label>
            <select
              id="scheme-ration-select"
              value={rationCard}
              onChange={(e) => setRationCard(e.target.value as any)}
              aria-label="Select ration card category"
              className="w-full px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 cursor-pointer"
            >
              <option value="BPL">Below Poverty Line (BPL)</option>
              <option value="AAY">Antyodaya Anna Yojana (AAY)</option>
              <option value="APL">Above Poverty Line (APL)</option>
              <option value="None">No Ration Card</option>
            </select>
          </div>

          {/* Disability / PwD */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1 flex items-center justify-between">
            <div>
              <label className="font-bold text-slate-700 block">PwD / Disability</label>
              <span className="text-[11px] text-slate-500">Certified ≥ 40% Disability</span>
            </div>
            <input
              id="scheme-disability-checkbox"
              type="checkbox"
              checked={isDisability}
              onChange={(e) => setIsDisability(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded cursor-pointer"
            />
          </div>

          {/* Gender */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
            <label className="font-bold text-slate-700 block">Gender</label>
            <select
              id="scheme-gender-select"
              value={gender}
              onChange={(e) => setGender(e.target.value as any)}
              aria-label="Select beneficiary gender"
              className="w-full px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 cursor-pointer"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>
      </div>

      {/* EVALUATION RESULTS LIST */}
      <div className="space-y-4">
        {results.map((res) => {
          const s = res.scheme;
          return (
            <div
              key={s.id}
              id={`scheme-card-${s.schemeCode}`}
              className={`bg-white rounded-3xl p-6 shadow-sm border transition ${
                res.isEligible ? 'border-emerald-300 ring-1 ring-emerald-400/30' : 'border-slate-200 opacity-90'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="bg-slate-900 text-white font-mono text-[10px] font-bold px-2 py-0.5 rounded">
                      {s.schemeCode}
                    </span>
                    <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded">
                      {s.category}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">
                      {s.ministry}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900">{s.title}</h3>
                  <p className="text-xs text-slate-700 leading-relaxed font-medium">{s.benefitsSummary}</p>
                </div>

                {/* Financial Benefit & Eligibility Badge */}
                <div className="text-left lg:text-right shrink-0">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Financial Cover</span>
                  <span className="text-base font-black text-slate-900 block">{s.maxFinancialBenefit}</span>
                  <span
                    className={`inline-flex items-center gap-1 mt-1 px-3 py-1 rounded-full text-xs font-bold ${
                      res.isEligible
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-slate-100 text-slate-700 border border-slate-300'
                    }`}
                  >
                    {res.isEligible ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Eligible (Rule Match)</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-3.5 h-3.5 text-slate-500" />
                        <span>Criteria Unmet</span>
                      </>
                    )}
                  </span>
                </div>
              </div>

              {/* DETERMINISTIC AUDIT TRACE (Why Eligible vs Unmet) */}
              <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {/* Matched Criteria */}
                <div className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-2xl space-y-1.5">
                  <span className="font-bold text-emerald-950 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Matched Deterministic Criteria ({res.matchedCriteria.length})
                  </span>
                  <ul className="space-y-1 text-emerald-900">
                    {res.matchedCriteria.map((c, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-emerald-600 font-bold">•</span>
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Unmet Criteria */}
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-1.5">
                  <span className="font-bold text-slate-800 flex items-center gap-1.5">
                    <Info className="w-4 h-4 text-slate-500" />
                    Unmet Rules ({res.unmetCriteria.length})
                  </span>
                  {res.unmetCriteria.length === 0 ? (
                    <p className="text-emerald-700 font-medium">All mandatory scheme conditions satisfied.</p>
                  ) : (
                    <ul className="space-y-1 text-slate-700">
                      {res.unmetCriteria.map((u, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-amber-600 font-bold">•</span>
                          <span>{u}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* Required Documents & Official Portal Links */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
                <div className="space-y-0.5">
                  <span className="text-slate-500 font-semibold block">Required Verification Documents:</span>
                  <p className="text-slate-800 font-medium">{s.requiredDocuments.join(' • ')}</p>
                </div>

                <a
                  href={s.officialPortalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-blue-700 hover:text-blue-900 font-bold hover:underline shrink-0"
                >
                  <span>{s.officialSourceLabel}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
