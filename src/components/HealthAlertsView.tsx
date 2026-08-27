import React, { useState } from 'react';
import {
  Radio,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Minus,
  MapPin,
  Calendar,
  ShieldCheck,
  Search,
  CheckCircle2,
  Info,
  Activity,
  HeartPulse
} from 'lucide-react';
import { HealthAlert } from '../types';

interface HealthAlertsViewProps {
  alerts: HealthAlert[];
  patientPinCode: string;
}

export const HealthAlertsView: React.FC<HealthAlertsViewProps> = ({
  alerts,
  patientPinCode,
}) => {
  const [filterPin, setFilterPin] = useState('');
  const [filterSeverity, setFilterSeverity] = useState<'All' | 'High' | 'Moderate' | 'Low'>('All');

  const filteredAlerts = alerts.filter((a) => {
    const matchesPin = !filterPin || a.pinCode.includes(filterPin) || a.district.toLowerCase().includes(filterPin.toLowerCase());
    const matchesSeverity = filterSeverity === 'All' || a.severity === filterSeverity;
    return matchesPin && matchesSeverity;
  });

  return (
    <div id="health-alerts-surveillance-view" className="space-y-6 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-sm border border-slate-800 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-amber-500/20 text-amber-300 text-[10px] font-bold px-2.5 py-0.5 rounded border border-amber-400/30 uppercase tracking-wider flex items-center gap-1">
              <Radio className="w-3.5 h-3.5 animate-pulse text-amber-400" />
              Epidemiological Disease Surveillance
            </span>
            <span className="bg-slate-800 text-slate-300 text-[10px] font-mono px-2 py-0.5 rounded">
              PIN-Code Geo-Fenced
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white mt-1.5">
            Public Health Alerts & Prevention Advisory
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time hyper-local disease outbreak monitoring and public hygiene advisories.
          </p>
        </div>

        <div className="bg-slate-800/90 border border-slate-700 rounded-2xl px-5 py-3 text-center shrink-0">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Active PIN Codes</span>
          <span className="text-2xl font-black text-amber-400">{alerts.length} Monitored</span>
          <span className="block text-[10px] text-slate-400">Urban & Rural Clusters</span>
        </div>
      </div>

      {/* Mandatory Demo Disclaimer */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-900">
        <Info className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
        <div>
          <strong className="text-amber-950 font-bold">Simulated Surveillance Data Notice: </strong>
          <span>
            These epidemiological figures are anonymized and simulated for prototype evaluation purposes. They demonstrate
            how the Swasthya Card layer connects national surveillance signals to personalized patient dashboards.
          </span>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            id="health-alerts-search-pin-input"
            type="text"
            value={filterPin}
            onChange={(e) => setFilterPin(e.target.value)}
            placeholder="Search PIN Code (e.g. 110085) or District..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-slate-500 font-semibold">Severity:</span>
          {(['All', 'High', 'Moderate', 'Low'] as const).map((sev) => (
            <button
              key={sev}
              id={`filter-severity-${sev.toLowerCase()}-btn`}
              onClick={() => setFilterSeverity(sev)}
              className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                filterSeverity === sev
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {/* Alerts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredAlerts.map((alert) => {
          const isPatientLocal = alert.pinCode === patientPinCode;
          return (
            <div
              key={alert.id}
              id={`health-alert-card-${alert.pinCode}`}
              className={`bg-white rounded-3xl p-6 shadow-sm border space-y-4 transition ${
                isPatientLocal ? 'border-amber-400 ring-2 ring-amber-400/20 bg-amber-50/10' : 'border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="bg-slate-900 text-white font-mono text-xs font-black px-2 py-0.5 rounded">
                      PIN {alert.pinCode}
                    </span>
                    <span className="text-xs text-slate-600 font-semibold flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {alert.district}, {alert.state}
                    </span>
                    {isPatientLocal && (
                      <span className="bg-amber-100 text-amber-900 text-[10px] font-bold px-2 py-0.5 rounded border border-amber-300">
                        Your Location
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mt-2">{alert.disease}</h3>
                </div>

                {/* Severity Badge */}
                <div className="text-right shrink-0">
                  <span
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${
                      alert.severity === 'High'
                        ? 'bg-rose-100 text-rose-800 border border-rose-300'
                        : alert.severity === 'Moderate'
                        ? 'bg-amber-100 text-amber-800 border border-amber-300'
                        : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    }`}
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>{alert.severity} Severity</span>
                  </span>

                  <div className="flex items-center gap-1 justify-end text-[11px] text-slate-500 font-medium mt-1">
                    <span>Trend:</span>
                    <span className="font-bold text-slate-800 flex items-center gap-0.5">
                      {alert.trend === 'Increasing' && <TrendingUp className="w-3.5 h-3.5 text-rose-600" />}
                      {alert.trend === 'Decreasing' && <TrendingDown className="w-3.5 h-3.5 text-emerald-600" />}
                      {alert.trend === 'Stable' && <Minus className="w-3.5 h-3.5 text-slate-500" />}
                      {alert.trend}
                    </span>
                  </div>
                </div>
              </div>

              {/* Public Advisory Box */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-800 leading-relaxed font-medium">
                {alert.publicAdvisory}
              </div>

              {/* Actionable Prevention Checklist */}
              <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
                <span className="font-bold text-slate-900 uppercase tracking-wider text-[11px] block">
                  Citizen Prevention Checklist
                </span>
                <ul className="space-y-1.5 text-slate-700">
                  {alert.recommendedActions.map((act, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{act}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Footer info */}
              <div className="pt-2 flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-100">
                <span>Cluster Cases Reported: <strong className="text-slate-700">{alert.reportedCasesCount} Cases</strong></span>
                <span>As of: <strong className="text-slate-700">{alert.reportedDate}</strong></span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
