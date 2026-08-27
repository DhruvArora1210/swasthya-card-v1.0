import React, { useState, useMemo } from 'react';
import {
  Pill,
  Search,
  MapPin,
  Building2,
  TrendingDown,
  Sparkles,
  Phone,
  Clock,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Calculator,
  ChevronRight,
  ExternalLink,
  Filter,
  ArrowRightLeft,
  Navigation,
  Info
} from 'lucide-react';
import { MedicineItem, PharmacyStore, Patient, LanguageCode } from '../types';
import { MOCK_MEDICINES, MOCK_PHARMACIES } from '../data/mockMedicines';

interface MedicineLocatorViewProps {
  patient?: Patient | null;
  language?: LanguageCode;
}

export const MedicineLocatorView: React.FC<MedicineLocatorViewProps> = ({
  patient,
  language = 'en',
}) => {
  const isHindi = language === 'hi';
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedMedicine, setSelectedMedicine] = useState<MedicineItem>(MOCK_MEDICINES[0]);
  const [filterJanAushadhiOnly, setFilterJanAushadhiOnly] = useState<boolean>(false);
  const [pinCodeFilter, setPinCodeFilter] = useState<string>(patient?.address?.pinCode || '110085');
  const [activeTab, setActiveTab] = useState<'finder' | 'calculator'>('finder');

  // Interactive savings calculator state (user can toggle meds)
  const [calculatorSelectedMeds, setCalculatorSelectedMeds] = useState<string[]>([
    'med_telmisartan_40',
    'med_metformin_500',
    'med_aspirin_75',
    'med_atorvastatin_20',
  ]);

  const categories = useMemo(() => {
    const set = new Set(MOCK_MEDICINES.map((m) => m.category));
    return ['all', ...Array.from(set)];
  }, []);

  const filteredMedicines = useMemo(() => {
    return MOCK_MEDICINES.filter((m) => {
      const matchCategory = selectedCategory === 'all' || m.category === selectedCategory;
      const term = searchTerm.toLowerCase();
      const matchSearch =
        m.genericName.toLowerCase().includes(term) ||
        m.brandedName.toLowerCase().includes(term) ||
        m.therapeuticUse.toLowerCase().includes(term) ||
        m.commonBrandExamples.some((b) => b.toLowerCase().includes(term));
      return matchCategory && matchSearch;
    });
  }, [searchTerm, selectedCategory]);

  const filteredPharmacies = useMemo(() => {
    return MOCK_PHARMACIES.filter((p) => {
      if (filterJanAushadhiOnly && !p.isJanAushadhiKendra) return false;
      return true;
    }).sort((a, b) => a.distanceKm - b.distanceKm);
  }, [filterJanAushadhiOnly]);

  // Calculator totals
  const totalBrandedMonthly = useMemo(() => {
    return calculatorSelectedMeds.reduce((acc, medId) => {
      const med = MOCK_MEDICINES.find((m) => m.id === medId);
      return acc + (med ? med.brandedMarketPriceInr * 3 : 0); // 30-day supply (approx 3 strips of 10)
    }, 0);
  }, [calculatorSelectedMeds]);

  const totalJanAushadhiMonthly = useMemo(() => {
    return calculatorSelectedMeds.reduce((acc, medId) => {
      const med = MOCK_MEDICINES.find((m) => m.id === medId);
      return acc + (med ? med.janAushadhiPriceInr * 3 : 0);
    }, 0);
  }, [calculatorSelectedMeds]);

  const monthlySavings = totalBrandedMonthly - totalJanAushadhiMonthly;
  const annualSavings = monthlySavings * 12;
  const overallSavingsPercent = totalBrandedMonthly > 0 ? Math.round((monthlySavings / totalBrandedMonthly) * 100) : 0;

  const toggleCalculatorMed = (medId: string) => {
    setCalculatorSelectedMeds((prev) =>
      prev.includes(medId) ? prev.filter((id) => id !== medId) : [...prev, medId]
    );
  };

  return (
    <div id="medicine-locator-view" className="space-y-6 animate-in fade-in duration-200">
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-emerald-800/40 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="bg-emerald-500/20 text-emerald-300 text-xs font-mono font-bold px-3 py-1 rounded-full border border-emerald-400/30 flex items-center gap-1.5">
                <Pill className="w-3.5 h-3.5 text-emerald-300" />
                {isHindi ? 'दवा लोकेटर एवं मूल्य तुलना' : 'Medicine Locator & Jan Aushadhi Price Engine'}
              </span>
              <span className="bg-blue-500/20 text-blue-300 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-blue-400/30">
                PMBJP Empanelled
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              {isHindi ? 'किफायती जेनेरिक दवाइयां और नजदीकी केंद्र खोजें' : 'Compare Medicine Prices & Locate Jan Aushadhi Kendras'}
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              {isHindi
                ? 'ब्रांडेड दवाइयों के स्थान पर WHO-GMP प्रमाणित जेनेरिक दवाएं प्राप्त कर 85% तक बचत करें। नजदीकी प्रधानमंत्री भारतीय जनऔषधि केंद्र पर लाइव स्टॉक देखें।'
                : 'Save up to 90% on chronic & essential medications by switching to high-quality WHO-GMP certified generic equivalents at PMBJP Kendras and verified local chemists.'}
            </p>
          </div>

          {/* Quick Tab Switcher */}
          <div className="flex bg-slate-800/80 p-1 rounded-2xl border border-slate-700/80 shrink-0 self-start md:self-auto">
            <button
              onClick={() => setActiveTab('finder')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'finder'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span>{isHindi ? 'दवा एवं केंद्र खोजें' : 'Search & Locate'}</span>
            </button>
            <button
              onClick={() => setActiveTab('calculator')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'calculator'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>{isHindi ? 'बचत कैलकुलेटर' : 'Rx Savings Calc'}</span>
            </button>
          </div>
        </div>
      </div>

      {activeTab === 'finder' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT: Medicine Selection & Price Comparison (7 cols) */}
          <div className="lg:col-span-7 space-y-5">
            {/* Search & Category Filter bar */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder={isHindi ? 'दवा का नाम, सॉल्ट या ब्रांड खोजें (उदा. Telmisartan, Metformin, Dolo)...' : 'Search by generic salt, brand name or therapeutic use (e.g. Telma, Glycomet, Pan 40)...'}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition"
                />
              </div>

              {/* Category chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
                <span className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider shrink-0 mr-1 flex items-center gap-1">
                  <Filter className="w-3 h-3" /> Class:
                </span>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {cat === 'all' ? (isHindi ? 'सभी श्रेणियां' : 'All Classes') : cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Medicine Directory List */}
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {isHindi ? 'उपलब्ध जेनेरिक दवाइयां' : 'Available Essential & Chronic Medicines'} ({filteredMedicines.length})
                </span>
                <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> PMBJP Standardized
                </span>
              </div>

              <div className="space-y-2.5 max-h-[480px] overflow-y-auto pr-1">
                {filteredMedicines.map((med) => {
                  const isSelected = selectedMedicine.id === med.id;
                  return (
                    <div
                      key={med.id}
                      onClick={() => setSelectedMedicine(med)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-50/80 border-emerald-500 shadow-md ring-1 ring-emerald-400'
                          : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/70 shadow-sm'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-sm font-bold text-slate-900">
                              {med.genericName}
                            </h3>
                            <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded border border-slate-200">
                              {med.dosage} • {med.form}
                            </span>
                            <span className="bg-blue-50 text-blue-700 text-[10px] font-semibold px-2 py-0.5 rounded border border-blue-100">
                              {med.category}
                            </span>
                          </div>

                          <p className="text-xs text-slate-500">
                            <span className="font-semibold text-slate-700">Common Brands:</span> {med.brandedName} ({med.commonBrandExamples.join(', ')})
                          </p>
                          <p className="text-[11px] text-slate-400 italic">
                            {med.therapeuticUse}
                          </p>
                        </div>

                        {/* Price Comparison Box */}
                        <div className="text-right shrink-0 bg-white p-2.5 rounded-xl border border-slate-200/80 shadow-xs">
                          <div className="text-[10px] text-slate-400 line-through">
                            Branded: ₹{med.brandedMarketPriceInr.toFixed(2)}
                          </div>
                          <div className="text-sm font-black text-emerald-700 flex items-center justify-end gap-1">
                            ₹{med.janAushadhiPriceInr.toFixed(2)}
                          </div>
                          <span className="inline-block bg-emerald-100 text-emerald-800 text-[10px] font-extrabold px-1.5 py-0.2 rounded mt-0.5">
                            Save {med.savingsPercentage}%
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {filteredMedicines.length === 0 && (
                  <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center space-y-2">
                    <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
                    <p className="text-xs text-slate-600 font-medium">No matching medicines found for "{searchTerm}".</p>
                  </div>
                )}
              </div>
            </div>

            {/* Active Selected Medicine Deep-Dive Price Card */}
            {selectedMedicine && (
              <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-5 border border-slate-700 shadow-md space-y-4">
                <div className="flex items-center justify-between border-b border-slate-700 pb-3">
                  <div>
                    <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider block font-bold">
                      Price Transparency Breakdown
                    </span>
                    <h3 className="text-base font-bold text-white">
                      {selectedMedicine.genericName} ({selectedMedicine.dosage})
                    </h3>
                  </div>
                  <span className="bg-emerald-500/20 text-emerald-300 text-xs font-black px-2.5 py-1 rounded-lg border border-emerald-400/40">
                    {selectedMedicine.savingsPercentage}% Cheaper
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Jan Aushadhi Kendra Option */}
                  <div className="bg-emerald-950/60 border border-emerald-500/40 rounded-xl p-3.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Jan Aushadhi Generic
                      </span>
                      <span className="text-[10px] bg-emerald-500/30 text-emerald-200 px-1.5 py-0.5 rounded font-mono font-bold">
                        PMBJP
                      </span>
                    </div>
                    <div className="text-2xl font-black text-white">
                      ₹{selectedMedicine.janAushadhiPriceInr.toFixed(2)}{' '}
                      <span className="text-xs font-normal text-emerald-300">/ {selectedMedicine.packSize}</span>
                    </div>
                    <p className="text-[11px] text-emerald-200/80 leading-tight">
                      Standardized Indian Pharmacopoeia (IP) formulation with identical bio-equivalence & active ingredients.
                    </p>
                  </div>

                  {/* Private Branded Market Option */}
                  <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-3.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                        <ArrowRightLeft className="w-4 h-4 text-slate-400" /> Branded Market Avg
                      </span>
                      <span className="text-[10px] bg-slate-700 text-slate-300 px-1.5 py-0.5 rounded font-mono">
                        Commercial MRP
                      </span>
                    </div>
                    <div className="text-2xl font-black text-slate-200">
                      ₹{selectedMedicine.brandedMarketPriceInr.toFixed(2)}{' '}
                      <span className="text-xs font-normal text-slate-400">/ {selectedMedicine.packSize}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-tight">
                      Includes promotional marketing overhead, sales margins, and brand-name licensing costs.
                    </p>
                  </div>
                </div>

                <div className="bg-slate-800/50 rounded-xl p-3 border border-slate-700/80 flex items-center justify-between text-xs text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <Info className="w-4 h-4 text-amber-400 shrink-0" />
                    Direct patient savings per pack:
                  </span>
                  <span className="font-extrabold text-emerald-400 text-sm">
                    ₹{(selectedMedicine.brandedMarketPriceInr - selectedMedicine.janAushadhiPriceInr).toFixed(2)}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: Pharmacies & Jan Aushadhi Kendra Locator (5 cols) */}
          <div className="lg:col-span-5 space-y-5">
            {/* Filter Card */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-rose-600" /> Nearby Pharmacies & Kendras
                </h3>
                <div className="flex items-center gap-1 text-[11px] text-slate-500 font-mono">
                  PIN: <span className="font-bold text-slate-800">{pinCodeFilter}</span>
                </div>
              </div>

              {/* Jan Aushadhi Only toggle */}
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer bg-slate-50 p-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 transition">
                <input
                  type="checkbox"
                  checked={filterJanAushadhiOnly}
                  onChange={(e) => setFilterJanAushadhiOnly(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                />
                <span>Show PMBJP Jan Aushadhi Kendras Only</span>
              </label>
            </div>

            {/* Pharmacies List */}
            <div className="space-y-3 max-h-[720px] overflow-y-auto pr-1">
              {filteredPharmacies.map((pharmacy) => {
                const stockStatus = pharmacy.stockAvailability[selectedMedicine.id] || 'In Stock';
                const isJanAushadhi = pharmacy.isJanAushadhiKendra;

                return (
                  <div
                    key={pharmacy.id}
                    className={`bg-white rounded-2xl p-4 border transition shadow-sm space-y-3 ${
                      isJanAushadhi ? 'border-emerald-200 ring-1 ring-emerald-100' : 'border-slate-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-xs font-bold text-slate-900">
                            {pharmacy.name}
                          </h4>
                          {isJanAushadhi && (
                            <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                              Govt PMBJP
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                          {pharmacy.address}, {pharmacy.pinCode}
                        </p>
                      </div>

                      <span className="text-xs font-bold text-slate-800 bg-slate-100 px-2 py-1 rounded-lg shrink-0">
                        {pharmacy.distanceKm} km
                      </span>
                    </div>

                    {/* Stock Status for currently selected medicine */}
                    <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/80 flex items-center justify-between text-xs">
                      <span className="text-slate-600 text-[11px] truncate max-w-[170px]">
                        Stock for <span className="font-bold text-slate-800">{selectedMedicine.genericName.split(' ')[0]}</span>:
                      </span>
                      <span
                        className={`font-bold text-[11px] px-2 py-0.5 rounded-full flex items-center gap-1 ${
                          stockStatus === 'In Stock'
                            ? 'bg-emerald-100 text-emerald-800'
                            : stockStatus === 'Low Stock'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {stockStatus === 'In Stock' && <CheckCircle2 className="w-3 h-3" />}
                        {stockStatus === 'Low Stock' && <AlertCircle className="w-3 h-3" />}
                        {stockStatus}
                      </span>
                    </div>

                    {/* Meta info & Action Buttons */}
                    <div className="flex items-center justify-between pt-1 text-[11px] text-slate-500 border-t border-slate-100">
                      <div className="flex items-center gap-2">
                        <span className="flex items-center gap-1 text-emerald-700 font-semibold">
                          <Clock className="w-3 h-3" /> {pharmacy.timings}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <a
                          href={`tel:${pharmacy.phone}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg transition"
                        >
                          <Phone className="w-3 h-3 text-slate-500" />
                          <span>Call</span>
                        </a>
                        <button
                          onClick={() => {
                            const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(pharmacy.name + ' ' + pharmacy.address)}`;
                            window.open(url, '_blank');
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg transition shadow-xs cursor-pointer"
                        >
                          <Navigation className="w-3 h-3" />
                          <span>Directions</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: INTERACTIVE RX SAVINGS CALCULATOR */}
      {activeTab === 'calculator' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-700 block">
                  Prescription Savings Simulator
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                  {isHindi ? 'महीने और साल भर की दवाइयों पर बचत की गणना करें' : 'Calculate Your Monthly & Annual Prescription Savings'}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Select your regular prescriptions below to see how much your household saves by procuring generic medicines from Jan Aushadhi Kendras.
                </p>
              </div>

              {patient?.fullName && (
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 text-xs">
                  <span className="text-slate-500 block">Pre-filled for:</span>
                  <span className="font-bold text-slate-900">{patient.fullName}</span>
                  <span className="text-emerald-700 block text-[11px] font-semibold mt-0.5">3 Active Chronic Prescriptions</span>
                </div>
              )}
            </div>

            {/* Savings Visual Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 text-center space-y-1">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Commercial Branded Monthly
                </span>
                <div className="text-2xl font-black text-slate-800">
                  ₹{totalBrandedMonthly.toFixed(2)}
                </div>
                <span className="text-[11px] text-slate-400">Regular Retail Pharmacy</span>
              </div>

              <div className="bg-emerald-50 rounded-2xl p-5 border border-emerald-300 text-center space-y-1">
                <span className="text-xs font-semibold text-emerald-800 uppercase tracking-wider">
                  Jan Aushadhi Generic Monthly
                </span>
                <div className="text-2xl font-black text-emerald-700">
                  ₹{totalJanAushadhiMonthly.toFixed(2)}
                </div>
                <span className="text-[11px] text-emerald-600 font-semibold">PMBJP Kendra Rate</span>
              </div>

              <div className="bg-gradient-to-br from-emerald-600 to-teal-700 rounded-2xl p-5 text-white text-center space-y-1 shadow-md">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-100">
                  Estimated Annual Savings
                </span>
                <div className="text-2xl sm:text-3xl font-black text-white">
                  ₹{annualSavings.toFixed(2)}
                </div>
                <span className="text-xs font-bold text-emerald-200 bg-white/10 px-2 py-0.5 rounded-full inline-block">
                  Save {overallSavingsPercent}% Annually
                </span>
              </div>
            </div>

            {/* Medication Checklist */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Select Your Prescribed Medicines to Compare:
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {MOCK_MEDICINES.map((med) => {
                  const isChecked = calculatorSelectedMeds.includes(med.id);
                  const perMonthBranded = med.brandedMarketPriceInr * 3;
                  const perMonthGeneric = med.janAushadhiPriceInr * 3;
                  const monthlyDifference = perMonthBranded - perMonthGeneric;

                  return (
                    <div
                      key={med.id}
                      onClick={() => toggleCalculatorMed(med.id)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        isChecked
                          ? 'bg-emerald-50/70 border-emerald-400 ring-1 ring-emerald-300'
                          : 'bg-white border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {}} // handled by parent onClick
                          className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 pointer-events-none"
                        />
                        <div>
                          <div className="text-xs font-bold text-slate-900">{med.genericName}</div>
                          <div className="text-[11px] text-slate-500">
                            Brand: {med.brandedName} • {med.dosage}
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-xs font-bold text-emerald-700">
                          -₹{monthlyDifference.toFixed(0)}/mo
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          ₹{perMonthGeneric.toFixed(0)} vs ₹{perMonthBranded.toFixed(0)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
