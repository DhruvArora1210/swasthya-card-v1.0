import React, { useState, useEffect } from 'react';
import {
  Activity,
  Shield,
  ShieldCheck,
  Download,
  Filter,
  Info,
  Lock,
  Search,
  Database,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  FileSpreadsheet,
  FileCode,
  Layers,
  BarChart3,
  TrendingUp,
  MapPin,
  Users,
  EyeOff,
  Scale,
  Check,
  Sparkles,
} from 'lucide-react';
import { AuthService } from '../services/authService';
import { ResearchAggregateResult, ResearchQueryFilter, ResearchIntelligenceOverview } from '../types';

interface HealthResearchViewProps {
  onNavigateHome?: () => void;
}

export const HealthResearchView: React.FC<HealthResearchViewProps> = ({ onNavigateHome }) => {
  // Authentication & Overview State
  const [researcherUser, setResearcherUser] = useState<any>({
    name: 'Dr. Arvind Rao',
    role: 'HEALTH_AUTHORITY',
    title: 'ICMR / MoHFW Senior Research Fellow',
    institution: 'Indian Council of Medical Research (ICMR) Health Intelligence Cell',
    identifier: 'ICMR-RES-2026-9041 (AUTHORIZED RESEARCHER)',
  });
  const [overview, setOverview] = useState<ResearchIntelligenceOverview | null>(null);
  const [categories, setCategories] = useState<any>({
    diseases: ['ALL', 'Dengue Fever', 'Type 2 Diabetes Mellitus', 'Essential Hypertension', 'Acute Respiratory Infection (ARI)', 'Viral Hepatitis (HBV/HCV)', 'Pulmonary Tuberculosis (TB)', 'Ischemic Heart Disease (CAD)'],
    treatments: ['ALL'],
    regions: ['ALL', 'Delhi NCR', 'Maharashtra', 'Karnataka', 'Uttar Pradesh', 'Tamil Nadu', 'West Bengal', 'Rajasthan', 'Kerala'],
    periods: ['ALL', 'August 2026', '2026-Q3', '2026-Q2', '2026-Q1', '2025-Q4'],
    ageBands: ['ALL', '0-17', '18-29', '30-49', '50-69', '70+'],
  });

  // Query Filters
  const [filters, setFilters] = useState<ResearchQueryFilter>({
    diseaseCategory: 'ALL',
    treatmentCategory: 'ALL',
    geographicRegion: 'ALL',
    observationPeriod: 'ALL',
    ageBand: 'ALL',
    includeDevData: true,
  });

  // Query Results & Status
  const [queryResult, setQueryResult] = useState<ResearchAggregateResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportFormat, setExportFormat] = useState<'csv' | 'json'>('csv');
  const [exportSuccessMsg, setExportSuccessMsg] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'analytics' | 'architecture' | 'audit'>('analytics');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Load Overview & Initial Query
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setIsLoading(true);
      setErrorMsg(null);

      // Auto-authenticate default researcher session if not yet present
      try {
        await AuthService.loginResearcher('researcher@icmr.gov.in', 'Password@123');
      } catch (e) {
        console.warn('Researcher pre-auth notice:', e);
      }

      const [cats, ov, initialQuery] = await Promise.all([
        AuthService.getResearchCategories().catch(() => null),
        AuthService.getResearchOverview().catch(() => null),
        AuthService.queryResearchAggregates(filters, researcherUser.name).catch(() => null),
      ]);

      if (cats) setCategories(cats);
      if (ov) setOverview(ov);
      if (initialQuery) setQueryResult(initialQuery);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to initialize health intelligence data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExecuteQuery = async () => {
    try {
      setIsLoading(true);
      setErrorMsg(null);
      const res = await AuthService.queryResearchAggregates(filters, researcherUser.name);
      setQueryResult(res);
      // Refresh overview audit list
      const ov = await AuthService.getResearchOverview().catch(() => null);
      if (ov) setOverview(ov);
    } catch (err: any) {
      setErrorMsg(err.message || 'Research query failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportData = async (format: 'csv' | 'json') => {
    try {
      setIsExporting(true);
      setExportSuccessMsg(null);
      const { blob, filename } = await AuthService.exportResearchData(filters, format, researcherUser.name);
      
      // Trigger download
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      setExportSuccessMsg(`Successfully generated and downloaded ${filename}`);
      setTimeout(() => setExportSuccessMsg(null), 5000);

      // Refresh overview audit logs
      const ov = await AuthService.getResearchOverview().catch(() => null);
      if (ov) setOverview(ov);
    } catch (err: any) {
      setErrorMsg(err.message || 'Export failed');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div id="health-intelligence-view" className="min-h-screen bg-slate-50 text-slate-900 pb-16">
      {/* Top Government & Researcher Banner */}
      <div className="bg-slate-900 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-teal-600/20 border border-teal-500/30 flex items-center justify-center text-teal-400 font-bold">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-teal-400 bg-teal-950/80 px-2 py-0.5 rounded border border-teal-800/60">
                    ABDM Research Layer
                  </span>
                  <span className="text-xs text-slate-400">MoHFW & ICMR Surveillance Node</span>
                </div>
                <h1 className="text-lg font-bold text-white tracking-tight">
                  Privacy-Preserving Government Health Intelligence & Research Layer
                </h1>
              </div>
            </div>

            {/* Researcher Profile Badge */}
            <div className="flex items-center gap-3 bg-slate-800/80 border border-slate-700 px-3 py-2 rounded-lg text-xs">
              <div className="w-8 h-8 rounded-full bg-indigo-900/60 border border-indigo-500/40 flex items-center justify-center text-indigo-300 font-semibold">
                AR
              </div>
              <div>
                <div className="font-semibold text-slate-200">{researcherUser.name}</div>
                <div className="text-slate-400">{researcherUser.identifier}</div>
              </div>
              <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-950 text-emerald-300 border border-emerald-800">
                <ShieldCheck className="w-3 h-3 mr-1" /> Authorized
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Mandated Disclaimers & Public Health Notice */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Public Health / Dev Data Notice */}
          <div className="bg-amber-50/80 border border-amber-200/80 rounded-xl p-4 flex items-start gap-3 text-amber-900 text-xs leading-relaxed shadow-sm">
            <Info className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-amber-950 mb-0.5 uppercase tracking-wide text-[11px]">
                Consented & Synthetic Public Health Dataset — Not Raw Patient Records
              </div>
              <div>
                This interface presents aggregated, de-identified public health observations from patients who have explicitly opted into research via ABDM consent, supplemented by development surveillance records. Individual medical records and direct identifiers are never queried directly.
              </div>
            </div>
          </div>

          {/* Medical Claim & Causation Restriction Disclaimer */}
          <div className="bg-blue-50/80 border border-blue-200/80 rounded-xl p-4 flex items-start gap-3 text-blue-900 text-xs leading-relaxed shadow-sm">
            <Scale className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-blue-950 mb-0.5 uppercase tracking-wide text-[11px]">
                Mandatory Medical Claim Restriction Disclaimer
              </div>
              <div>
                Aggregated observations describe recorded outcomes and statistical associations in public health datasets. They do not establish clinical effectiveness, safety, or medical causation. Clinical decisions must always be directed by registered medical practitioners.
              </div>
            </div>
          </div>
        </div>

        {/* Global Surveillance Metric Highlights */}
        {overview && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="bg-white border border-slate-200/80 rounded-xl p-3 shadow-sm">
              <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Total Observations</div>
              <div className="text-xl font-bold text-slate-900 mt-1">
                {overview.totalResearchObservations.toLocaleString('en-IN')}
              </div>
              <div className="text-[10px] text-teal-600 mt-0.5">Surveillance Pool</div>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-xl p-3 shadow-sm">
              <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Consented Citizens</div>
              <div className="text-xl font-bold text-slate-900 mt-1">
                {overview.totalConsentedPatients}
              </div>
              <div className="text-[10px] text-emerald-600 mt-0.5">Active ABDM Consent</div>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-xl p-3 shadow-sm">
              <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Privacy Threshold</div>
              <div className="text-xl font-bold text-indigo-600 mt-1">
                k = {overview.privacyKAnonymityThreshold}
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">Strict K-Anonymity</div>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-xl p-3 shadow-sm">
              <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Monitored Diseases</div>
              <div className="text-xl font-bold text-slate-900 mt-1">
                {overview.monitoredDiseaseCount} Categories
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">ICD-11 / ABDM Aligned</div>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-xl p-3 shadow-sm">
              <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">States & Regions</div>
              <div className="text-xl font-bold text-slate-900 mt-1">
                {overview.activeRegionsCount} Jurisdictions
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">State-Level Aggregates</div>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-xl p-3 shadow-sm">
              <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">De-identification</div>
              <div className="text-xl font-bold text-emerald-600 mt-1">
                100% Server
              </div>
              <div className="text-[10px] text-emerald-700 mt-0.5">Zero Frontend PII</div>
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 space-x-6">
          <button
            onClick={() => setActiveTab('analytics')}
            className={`pb-3 text-sm font-medium transition-colors border-b-2 flex items-center gap-2 ${
              activeTab === 'analytics'
                ? 'border-teal-600 text-teal-700 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            Epidemiological Analytics & Outcome Metrics
          </button>
          <button
            onClick={() => setActiveTab('architecture')}
            className={`pb-3 text-sm font-medium transition-colors border-b-2 flex items-center gap-2 ${
              activeTab === 'architecture'
                ? 'border-teal-600 text-teal-700 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Shield className="w-4 h-4" />
            Privacy Architecture & K-Anonymity Isolation
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={`pb-3 text-sm font-medium transition-colors border-b-2 flex items-center gap-2 ${
              activeTab === 'audit'
                ? 'border-teal-600 text-teal-700 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Lock className="w-4 h-4" />
            Government Research Audit Logs
          </button>
        </div>

        {/* Tab 1: Analytics & Query Dashboard */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            {/* Filter Card */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2 text-slate-800 font-semibold text-sm">
                  <Filter className="w-4 h-4 text-teal-600" />
                  Deterministic Population Health Query Parameters
                </div>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filters.includeDevData}
                      onChange={(e) => setFilters({ ...filters, includeDevData: e.target.checked })}
                      className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                    />
                    Include Development Dataset (2,800 records)
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {/* Disease Filter */}
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Disease Condition</label>
                  <select
                    value={filters.diseaseCategory}
                    onChange={(e) => setFilters({ ...filters, diseaseCategory: e.target.value })}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-2 focus:ring-1 focus:ring-teal-500 focus:outline-none"
                  >
                    {categories.diseases?.map((d: string) => (
                      <option key={d} value={d}>
                        {d === 'ALL' ? 'All Monitored Diseases' : d}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Region Filter */}
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Geographic Region</label>
                  <select
                    value={filters.geographicRegion}
                    onChange={(e) => setFilters({ ...filters, geographicRegion: e.target.value })}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-2 focus:ring-1 focus:ring-teal-500 focus:outline-none"
                  >
                    {categories.regions?.map((r: string) => (
                      <option key={r} value={r}>
                        {r === 'ALL' ? 'All States & Regions' : r}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Period Filter */}
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Surveillance Period</label>
                  <select
                    value={filters.observationPeriod}
                    onChange={(e) => setFilters({ ...filters, observationPeriod: e.target.value })}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-2 focus:ring-1 focus:ring-teal-500 focus:outline-none"
                  >
                    {categories.periods?.map((p: string) => (
                      <option key={p} value={p}>
                        {p === 'ALL' ? 'All Observation Periods' : p}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Age Band Filter */}
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Age Band (Generalized)</label>
                  <select
                    value={filters.ageBand}
                    onChange={(e) => setFilters({ ...filters, ageBand: e.target.value })}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-2 focus:ring-1 focus:ring-teal-500 focus:outline-none"
                  >
                    {categories.ageBands?.map((a: string) => (
                      <option key={a} value={a}>
                        {a === 'ALL' ? 'All Age Bands' : `${a} Years`}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Query Action Buttons */}
                <div className="flex items-end gap-2">
                  <button
                    onClick={handleExecuteQuery}
                    disabled={isLoading}
                    className="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-medium text-xs py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                  >
                    {isLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                    Query Layer
                  </button>
                  <button
                    onClick={() => {
                      setFilters({
                        diseaseCategory: 'ALL',
                        treatmentCategory: 'ALL',
                        geographicRegion: 'ALL',
                        observationPeriod: 'ALL',
                        ageBand: 'ALL',
                        includeDevData: true,
                      });
                    }}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs py-2 px-2.5 rounded-lg border border-slate-300 transition-colors"
                    title="Reset Filters"
                  >
                    Reset
                  </button>
                </div>
              </div>
            </div>

            {/* Error Message */}
            {errorMsg && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-800 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Export Notification */}
            {exportSuccessMsg && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-emerald-800 text-xs flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span className="font-medium">{exportSuccessMsg}</span>
                </div>
                <span className="text-[10px] text-emerald-600 bg-emerald-100/60 px-2 py-0.5 rounded border border-emerald-300">
                  ABDM Export Audited
                </span>
              </div>
            )}

            {/* Query Results Section */}
            {queryResult && (
              <div className="space-y-6">
                {/* Suppression Notice if < 10 records */}
                {queryResult.isSuppressed ? (
                  <div className="bg-rose-50 border border-rose-200 rounded-xl p-6 text-center space-y-3">
                    <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center mx-auto">
                      <EyeOff className="w-6 h-6" />
                    </div>
                    <div className="max-w-md mx-auto">
                      <h3 className="text-sm font-bold text-rose-900 mb-1">
                        Privacy Threshold Enforced — Aggregate Output Suppressed
                      </h3>
                      <p className="text-xs text-rose-700 leading-relaxed">
                        {queryResult.suppressionReason}
                      </p>
                      <div className="mt-3 text-[11px] text-slate-600 bg-white/80 border border-rose-200/60 rounded-lg p-2.5 inline-block">
                        <strong>K-Anonymity Standard:</strong> Subgroups with fewer than {queryResult.minThreshold} observations are automatically hidden by the server to prevent cross-correlation and deductive re-identification.
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Primary Outcome Metrics Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {/* Recorded Improvement */}
                      <div className="bg-white border border-emerald-100 rounded-xl p-4 shadow-sm relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-50 rounded-bl-full pointer-events-none -mr-4 -mt-4"></div>
                        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                          Recorded Clinical Improvement
                        </div>
                        <div className="text-2xl font-black text-emerald-700 mt-2">
                          {queryResult.outcomePercentages?.improvedPct}%
                        </div>
                        <div className="text-xs text-slate-600 mt-1 flex items-center justify-between">
                          <span>{queryResult.outcomeCounts?.improved.toLocaleString()} observations</span>
                          <span className="text-[10px] text-emerald-700 font-medium bg-emerald-50 px-1.5 py-0.5 rounded">
                            Recovery / Stabilized
                          </span>
                        </div>
                      </div>

                      {/* Recorded No Change */}
                      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                          Recorded No Significant Change
                        </div>
                        <div className="text-2xl font-black text-slate-800 mt-2">
                          {queryResult.outcomePercentages?.noChangePct}%
                        </div>
                        <div className="text-xs text-slate-600 mt-1 flex items-center justify-between">
                          <span>{queryResult.outcomeCounts?.noChange.toLocaleString()} observations</span>
                          <span className="text-[10px] text-slate-600 font-medium bg-slate-100 px-1.5 py-0.5 rounded">
                            Unresponsive / Stable
                          </span>
                        </div>
                      </div>

                      {/* Recorded Adverse Events */}
                      <div className="bg-white border border-amber-200/80 rounded-xl p-4 shadow-sm">
                        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                          Recorded Adverse Event Signals
                        </div>
                        <div className="text-2xl font-black text-amber-700 mt-2">
                          {queryResult.outcomePercentages?.adverseEventPct}%
                        </div>
                        <div className="text-xs text-slate-600 mt-1 flex items-center justify-between">
                          <span>{queryResult.outcomeCounts?.adverseEvent.toLocaleString()} observations</span>
                          <span className="text-[10px] text-amber-800 font-medium bg-amber-50 px-1.5 py-0.5 rounded">
                            Drug Reactions Flagged
                          </span>
                        </div>
                      </div>

                      {/* Recorded Deterioration */}
                      <div className="bg-white border border-rose-100 rounded-xl p-4 shadow-sm">
                        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                          Recorded Disease Progression
                        </div>
                        <div className="text-2xl font-black text-rose-700 mt-2">
                          {queryResult.outcomePercentages?.deterioratedPct}%
                        </div>
                        <div className="text-xs text-slate-600 mt-1 flex items-center justify-between">
                          <span>{queryResult.outcomeCounts?.deteriorated.toLocaleString()} observations</span>
                          <span className="text-[10px] text-rose-700 font-medium bg-rose-50 px-1.5 py-0.5 rounded">
                            Critical Escalation
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Regional & Age-Band Distribution Breakdown */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Regional Distribution */}
                      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="text-sm font-bold text-slate-800 flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-teal-600" />
                            Geographic Jurisdiction Breakdown
                          </div>
                          <span className="text-[11px] text-slate-500">State-Level K-Anonymity</span>
                        </div>

                        <div className="space-y-2.5 pt-1">
                          {queryResult.regionBreakdown?.map((reg) => {
                            const pct =
                              queryResult.totalObservations > 0
                                ? Math.round((reg.count / queryResult.totalObservations) * 100)
                                : 0;
                            return (
                              <div key={reg.region} className="space-y-1">
                                <div className="flex items-center justify-between text-xs">
                                  <span className="font-medium text-slate-700">{reg.region}</span>
                                  <span className="text-slate-500">
                                    {reg.isSuppressed ? (
                                      <span className="text-rose-600 font-semibold">&lt;10 (Suppressed)</span>
                                    ) : (
                                      `${reg.count.toLocaleString()} obs (${pct}%)`
                                    )}
                                  </span>
                                </div>
                                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                  <div
                                    className="bg-teal-600 h-full rounded-full transition-all duration-300"
                                    style={{ width: `${reg.isSuppressed ? 0 : Math.max(pct, 2)}%` }}
                                  ></div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Age Band Breakdown */}
                      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="text-sm font-bold text-slate-800 flex items-center gap-2">
                            <Users className="w-4 h-4 text-indigo-600" />
                            Demographic Age Band Partitioning
                          </div>
                          <span className="text-[11px] text-slate-500">5-Tier Binning</span>
                        </div>

                        <div className="space-y-2.5 pt-1">
                          {queryResult.ageBandBreakdown?.map((band) => {
                            const pct =
                              queryResult.totalObservations > 0
                                ? Math.round((band.count / queryResult.totalObservations) * 100)
                                : 0;
                            return (
                              <div key={band.ageBand} className="space-y-1">
                                <div className="flex items-center justify-between text-xs">
                                  <span className="font-medium text-slate-700">{band.ageBand} Years</span>
                                  <span className="text-slate-500">
                                    {band.isSuppressed ? (
                                      <span className="text-rose-600 font-semibold">&lt;10 (Suppressed)</span>
                                    ) : (
                                      `${band.count.toLocaleString()} obs (${pct}%)`
                                    )}
                                  </span>
                                </div>
                                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                  <div
                                    className="bg-indigo-600 h-full rounded-full transition-all duration-300"
                                    style={{ width: `${band.isSuppressed ? 0 : Math.max(pct, 2)}%` }}
                                  ></div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Temporal Trend & Controlled Export Bar */}
                    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                          Export Authorized Research Aggregates
                        </div>
                        <div className="text-xs text-slate-500">
                          Exported files contain only generalized group aggregates with strict k-anonymity checks. All exports are permanently recorded in the ABDM audit trail.
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleExportData('csv')}
                          disabled={isExporting}
                          className="bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs py-2 px-3.5 rounded-lg flex items-center gap-1.5 transition-colors disabled:opacity-50"
                        >
                          <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                          Download CSV
                        </button>
                        <button
                          onClick={() => handleExportData('json')}
                          disabled={isExporting}
                          className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium text-xs py-2 px-3.5 rounded-lg border border-slate-300 flex items-center gap-1.5 transition-colors disabled:opacity-50"
                        >
                          <FileCode className="w-3.5 h-3.5 text-indigo-600" />
                          Download JSON
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Privacy Architecture Diagram */}
        {activeTab === 'architecture' && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                End-to-End Privacy-Preserving Health Intelligence Pipeline
              </h2>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                The Swasthya Card research framework guarantees that patient identity is mathematically and architecturally separated from the public health research layer.
              </p>
            </div>

            {/* Architecture Steps Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-2">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-xs">
                  1
                </div>
                <div className="font-bold text-slate-900 text-xs">Citizen Consent Gate</div>
                <div className="text-[11px] text-slate-600 leading-relaxed">
                  Citizens control opt-in, category permissions, and withdrawal via self-service portal. Withdrawal immediately stops all future data ingestion.
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">
                  2
                </div>
                <div className="font-bold text-slate-900 text-xs">Server-Side De-identification</div>
                <div className="text-[11px] text-slate-600 leading-relaxed">
                  Names, ABHA IDs, contacts, and medical document binaries are stripped. Ages bin into 5 broad brackets; addresses generalize to states.
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-xs">
                  3
                </div>
                <div className="font-bold text-slate-900 text-xs">K-Anonymity (k=10) Engine</div>
                <div className="text-[11px] text-slate-600 leading-relaxed">
                  Server strictly suppresses any query or breakdown sub-bucket with fewer than 10 observations to prevent small-group cross-referencing.
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs">
                  4
                </div>
                <div className="font-bold text-slate-900 text-xs">Immutable Audit Logging</div>
                <div className="text-[11px] text-slate-600 leading-relaxed">
                  Every query and data export is permanently signed into the central audit ledger with researcher credentials and purpose justification.
                </div>
              </div>
            </div>

            {/* Comparison Matrix Table */}
            <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
              <table className="w-full text-left">
                <thead className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-3">Data Field</th>
                    <th className="p-3">Operational EHR Layer</th>
                    <th className="p-3">Research & Intelligence Layer</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="p-3 font-medium text-slate-800">Citizen Full Name & ABHA ID</td>
                    <td className="p-3 text-emerald-700">Encrypted in Vault (Patient Owned)</td>
                    <td className="p-3 text-rose-700 font-semibold">100% Excluded / Stripped</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-medium text-slate-800">Exact Date of Birth</td>
                    <td className="p-3 text-emerald-700">Stored in Profile</td>
                    <td className="p-3 text-indigo-700 font-medium">Generalized to Age Bands (e.g. 30-49)</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-medium text-slate-800">Residential Address</td>
                    <td className="p-3 text-emerald-700">Full Street & PIN Code</td>
                    <td className="p-3 text-indigo-700 font-medium">Generalized to State/Region (e.g. Delhi NCR)</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-medium text-slate-800">Raw Clinical PDF / Notes</td>
                    <td className="p-3 text-emerald-700">Available under Doctor Consent</td>
                    <td className="p-3 text-rose-700 font-semibold">100% Excluded / Not Transferred</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-medium text-slate-800">Small Group Reporting</td>
                    <td className="p-3 text-slate-600">Individual Records Visible to Doctor</td>
                    <td className="p-3 text-amber-700 font-medium">Suppressed if Count &lt; 10 (k=10)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Government Research Audit Logs */}
        {activeTab === 'audit' && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Government Health Research Access & Query Ledger
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Immutable audit records of all research consent changes, queries, suppression events, and dataset exports.
                </p>
              </div>
              <button
                onClick={loadInitialData}
                className="text-xs text-teal-700 font-medium flex items-center gap-1 hover:underline"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Refresh Audit Trail
              </button>
            </div>

            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden text-xs">
              {overview?.recentAuditEvents && overview.recentAuditEvents.length > 0 ? (
                overview.recentAuditEvents.map((evt) => (
                  <div key={evt.id} className="p-3.5 hover:bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800 font-mono text-[11px] bg-slate-100 px-1.5 py-0.5 rounded">
                          {evt.action}
                        </span>
                        <span className="text-slate-500 text-[11px]">{new Date(evt.timestamp).toLocaleString()}</span>
                      </div>
                      <div className="text-slate-600 text-xs">{evt.details}</div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span className="text-[11px] text-teal-700 font-medium bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                        {evt.actor}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-slate-500 text-xs">
                  No research audit events recorded yet.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
