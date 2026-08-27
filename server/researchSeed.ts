import crypto from "crypto";

export interface ResearchConsentRecord {
  id: string;
  patientId: string;
  status: "OPTED_IN" | "OPTED_OUT" | "WITHDRAWN";
  permittedCategories: string[];
  purpose: string;
  createdAt: string;
  updatedAt: string;
  withdrawnAt: string | null;
}

export interface ResearchObservationRecord {
  researchObservationId: string;
  pseudonymousSubjectKey: string; // Internal salted HMAC, NEVER exposed to API
  diseaseCategory: string;
  treatmentCategory: string;
  recordedOutcome: "IMPROVED" | "NO_CHANGE" | "ADVERSE_EVENT" | "DETERIORATED";
  outcomeCategory: "CLINICAL_RECOVERY" | "STABILIZED" | "UNRESPONSIVE" | "ADVERSE_DRUG_REACTION" | "DISEASE_PROGRESSION";
  adverseEventDescription?: string;
  ageBand: "0-17" | "18-29" | "30-49" | "50-69" | "70+";
  gender: "Male" | "Female" | "Other";
  geographicRegion: string;
  district?: string;
  observationPeriod: string;
  sourceCategory: "OPD_CONSULTATION" | "DIAGNOSTIC_LAB" | "INPATIENT_DISCHARGE" | "EMERGENCY_TRIAGE";
  createdAt: string;
  isDevelopmentData: boolean;
}

export const MIN_RESEARCH_GROUP_SIZE = 10;

export const INITIAL_RESEARCH_CONSENTS: ResearchConsentRecord[] = [
  {
    id: "res_con_pat001",
    patientId: "pat_001", // Ramesh Kumar Sharma
    status: "OPTED_IN",
    permittedCategories: [
      "disease_conditions",
      "treatments_prescriptions",
      "clinical_outcomes",
      "laboratory_results",
      "adverse_events",
    ],
    purpose: "Public Health Surveillance, Epidemiology & Government Health Intelligence Studies (ABDM Research Layer)",
    createdAt: "2026-02-01T10:00:00Z",
    updatedAt: "2026-08-20T14:30:00Z",
    withdrawnAt: null,
  },
  {
    id: "res_con_pat002",
    patientId: "pat_002", // Priya Patel
    status: "OPTED_IN",
    permittedCategories: [
      "disease_conditions",
      "treatments_prescriptions",
      "clinical_outcomes",
      "laboratory_results",
    ],
    purpose: "Public Health Surveillance & Chronic Disease Burden Analysis",
    createdAt: "2026-03-15T11:00:00Z",
    updatedAt: "2026-03-15T11:00:00Z",
    withdrawnAt: null,
  },
  {
    id: "res_con_pat003",
    patientId: "pat_003", // Anita Devi
    status: "OPTED_OUT",
    permittedCategories: [],
    purpose: "Public Health Studies",
    createdAt: "2026-04-10T09:00:00Z",
    updatedAt: "2026-04-10T09:00:00Z",
    withdrawnAt: null,
  },
];

interface DiseaseTemplate {
  name: string;
  treatments: Array<{ name: string; weight: number }>;
  outcomeDistribution: {
    improved: number;
    noChange: number;
    adverseEvent: number;
    deteriorated: number;
  };
  adverseEvents: string[];
  typicalAgeBands: Array<"0-17" | "18-29" | "30-49" | "50-69" | "70+">;
}

const DISEASE_TEMPLATES: DiseaseTemplate[] = [
  {
    name: "Dengue Fever",
    treatments: [
      { name: "Supportive Hydration & Oral Fluids Protocol", weight: 45 },
      { name: "IV Fluid Resuscitation & Paracetamol Protocol", weight: 35 },
      { name: "Platelet Monitoring & Critical Inpatient Care", weight: 20 },
    ],
    outcomeDistribution: { improved: 87, noChange: 9, adverseEvent: 3, deteriorated: 1 },
    adverseEvents: [
      "Transient mild epigastric discomfort",
      "Minor petechial rash resolution delay",
      "Mild fluid overload transient response",
    ],
    typicalAgeBands: ["0-17", "18-29", "30-49", "50-69"],
  },
  {
    name: "Type 2 Diabetes Mellitus",
    treatments: [
      { name: "Metformin Monotherapy & Lifestyle Intervention", weight: 35 },
      { name: "Metformin + SGLT2 Inhibitor (Dapagliflozin) Combination", weight: 30 },
      { name: "Metformin + DPP-4 Inhibitor (Teneligliptin) Protocol", weight: 20 },
      { name: "Basal Insulin + Oral Hypoglycemic Protocol", weight: 15 },
    ],
    outcomeDistribution: { improved: 79, noChange: 15, adverseEvent: 4, deteriorated: 2 },
    adverseEvents: [
      "Mild transient gastrointestinal nausea with metformin",
      "Genitourinary mycotic discomfort with SGLT2i",
      "Minor documented hypoglycemia episode",
    ],
    typicalAgeBands: ["30-49", "50-69", "70+"],
  },
  {
    name: "Essential Hypertension",
    treatments: [
      { name: "Telmisartan (ARB) 40mg Monotherapy", weight: 40 },
      { name: "Amlodipine (CCB) 5mg Monotherapy", weight: 25 },
      { name: "Telmisartan + Amlodipine Dual Combination", weight: 25 },
      { name: "Telmisartan + Hydrochlorothiazide Combination", weight: 10 },
    ],
    outcomeDistribution: { improved: 83, noChange: 13, adverseEvent: 3, deteriorated: 1 },
    adverseEvents: [
      "Mild peripheral pedal edema with amlodipine",
      "Transient postural dizziness during initial titration",
      "Mild non-productive cough reflex",
    ],
    typicalAgeBands: ["30-49", "50-69", "70+"],
  },
  {
    name: "Acute Respiratory Infection (ARI)",
    treatments: [
      { name: "Symptomatic Antipyretic & Steam Protocol", weight: 40 },
      { name: "Amoxicillin-Clavulanate Antibacterial Course", weight: 30 },
      { name: "Inhaled Bronchodilator (Levosalbutamol + Budesonide)", weight: 20 },
      { name: "Azithromycin 500mg Protocol", weight: 10 },
    ],
    outcomeDistribution: { improved: 90, noChange: 7, adverseEvent: 2, deteriorated: 1 },
    adverseEvents: [
      "Mild loose stools with broad-spectrum antibiotic",
      "Mild transient oral throat dryness with inhaler",
    ],
    typicalAgeBands: ["0-17", "18-29", "30-49", "50-69", "70+"],
  },
  {
    name: "Viral Hepatitis (HBV/HCV)",
    treatments: [
      { name: "Direct-Acting Antiviral (Sofosbuvir + Velpatasvir)", weight: 45 },
      { name: "Tenofovir Disoproxil 300mg Regimen", weight: 35 },
      { name: "Supportive Nutritional & Hepatoprotective Protocol", weight: 20 },
    ],
    outcomeDistribution: { improved: 85, noChange: 11, adverseEvent: 3, deteriorated: 1 },
    adverseEvents: [
      "Mild transient fatigue during initial weeks",
      "Transient mild headache and nausea",
    ],
    typicalAgeBands: ["18-29", "30-49", "50-69"],
  },
  {
    name: "Pulmonary Tuberculosis (TB)",
    treatments: [
      { name: "DOTS First-Line 4-Drug Fixed Dose Combination (HRZE)", weight: 65 },
      { name: "Continuation Phase 3-Drug FDC (HRE)", weight: 25 },
      { name: "Bedaquiline-Containing Regimen for Drug-Resistant TB", weight: 10 },
    ],
    outcomeDistribution: { improved: 88, noChange: 8, adverseEvent: 3, deteriorated: 1 },
    adverseEvents: [
      "Harmless orange-red urine coloration (Rifampicin)",
      "Mild asymptomatic transaminase elevation",
      "Mild joint aches with Pyrazinamide",
    ],
    typicalAgeBands: ["18-29", "30-49", "50-69", "70+"],
  },
  {
    name: "Ischemic Heart Disease (CAD)",
    treatments: [
      { name: "Dual Antiplatelet (Aspirin + Clopidogrel) & Atorvastatin", weight: 50 },
      { name: "Aspirin + Metoprolol Succinate + Rosuvastatin", weight: 30 },
      { name: "Sublingual Nitroglycerin & Ramipril Guideline Protocol", weight: 20 },
    ],
    outcomeDistribution: { improved: 81, noChange: 14, adverseEvent: 3, deteriorated: 2 },
    adverseEvents: [
      "Mild bruising tendencies with antiplatelet therapy",
      "Transient flushing and headache with nitrates",
      "Mild myalgia on high-intensity statin protocol",
    ],
    typicalAgeBands: ["50-69", "70+"],
  },
];

const REGIONS = [
  { region: "Delhi NCR", weight: 22 },
  { region: "Maharashtra", weight: 18 },
  { region: "Karnataka", weight: 14 },
  { region: "Uttar Pradesh", weight: 16 },
  { region: "Tamil Nadu", weight: 12 },
  { region: "West Bengal", weight: 8 },
  { region: "Rajasthan", weight: 6 },
  { region: "Kerala", weight: 4 },
];

const PERIODS = [
  { period: "August 2026", weight: 35 },
  { period: "2026-Q3", weight: 25 },
  { period: "2026-Q2", weight: 20 },
  { period: "2026-Q1", weight: 15 },
  { period: "2025-Q4", weight: 5 },
];

const GENDERS: Array<"Male" | "Female" | "Other"> = ["Male", "Female", "Other"];
const SOURCES: Array<"OPD_CONSULTATION" | "DIAGNOSTIC_LAB" | "INPATIENT_DISCHARGE" | "EMERGENCY_TRIAGE"> = [
  "OPD_CONSULTATION",
  "DIAGNOSTIC_LAB",
  "INPATIENT_DISCHARGE",
  "EMERGENCY_TRIAGE",
];

// Helper to pick weighted random element
function pickWeighted<T extends { weight: number }>(items: T[], seedRandom: () => number): T {
  const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
  let rand = seedRandom() * totalWeight;
  for (const item of items) {
    if (rand < item.weight) return item;
    rand -= item.weight;
  }
  return items[0];
}

// Pseudo-random generator with deterministic seed for reproducible research observations
function createPRNG(seed: number) {
  let s = seed;
  return function () {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export function generateDevelopmentResearchDataset(count: number = 2800): ResearchObservationRecord[] {
  const prng = createPRNG(42891);
  const observations: ResearchObservationRecord[] = [];

  for (let i = 0; i < count; i++) {
    const diseaseTemplate = DISEASE_TEMPLATES[Math.floor(prng() * DISEASE_TEMPLATES.length)];
    const treatment = pickWeighted(diseaseTemplate.treatments, prng);
    const regionObj = pickWeighted(REGIONS, prng);
    const periodObj = pickWeighted(PERIODS, prng);
    
    // Pick age band from typical age bands for this disease
    const ageBand = diseaseTemplate.typicalAgeBands[Math.floor(prng() * diseaseTemplate.typicalAgeBands.length)];
    const genderRoll = prng();
    const gender = genderRoll < 0.52 ? "Male" : genderRoll < 0.98 ? "Female" : "Other";

    // Determine outcome based on distribution
    const outcomeRoll = prng() * 100;
    const dist = diseaseTemplate.outcomeDistribution;
    let recordedOutcome: "IMPROVED" | "NO_CHANGE" | "ADVERSE_EVENT" | "DETERIORATED" = "IMPROVED";
    let outcomeCategory: "CLINICAL_RECOVERY" | "STABILIZED" | "UNRESPONSIVE" | "ADVERSE_DRUG_REACTION" | "DISEASE_PROGRESSION" = "CLINICAL_RECOVERY";
    let adverseEventDescription: string | undefined = undefined;

    if (outcomeRoll < dist.improved) {
      recordedOutcome = "IMPROVED";
      outcomeCategory = prng() > 0.4 ? "CLINICAL_RECOVERY" : "STABILIZED";
    } else if (outcomeRoll < dist.improved + dist.noChange) {
      recordedOutcome = "NO_CHANGE";
      outcomeCategory = "UNRESPONSIVE";
    } else if (outcomeRoll < dist.improved + dist.noChange + dist.adverseEvent) {
      recordedOutcome = "ADVERSE_EVENT";
      outcomeCategory = "ADVERSE_DRUG_REACTION";
      adverseEventDescription = diseaseTemplate.adverseEvents[Math.floor(prng() * diseaseTemplate.adverseEvents.length)];
    } else {
      recordedOutcome = "DETERIORATED";
      outcomeCategory = "DISEASE_PROGRESSION";
    }

    const sourceCategory = SOURCES[Math.floor(prng() * SOURCES.length)];
    const obsId = `res_obs_dev_${100000 + i}`;
    const pseudonymousSubjectKey = crypto
      .createHmac("sha256", "Swasthya_Research_Internal_Salt_2026")
      .update(`synthetic_sub_${i % 950}`)
      .digest("hex");

    // Month dates based on period
    const day = Math.floor(1 + prng() * 27);
    const dayStr = day < 10 ? `0${day}` : `${day}`;
    let createdAtDate = `2026-08-${dayStr}T10:00:00Z`;
    if (periodObj.period === "2026-Q2") {
      createdAtDate = `2026-05-${dayStr}T10:00:00Z`;
    } else if (periodObj.period === "2026-Q1") {
      createdAtDate = `2026-02-${dayStr}T10:00:00Z`;
    } else if (periodObj.period === "2025-Q4") {
      createdAtDate = `2025-11-${dayStr}T10:00:00Z`;
    }

    observations.push({
      researchObservationId: obsId,
      pseudonymousSubjectKey,
      diseaseCategory: diseaseTemplate.name,
      treatmentCategory: treatment.name,
      recordedOutcome,
      outcomeCategory,
      adverseEventDescription,
      ageBand,
      gender,
      geographicRegion: regionObj.region,
      observationPeriod: periodObj.period,
      sourceCategory,
      createdAt: createdAtDate,
      isDevelopmentData: true,
    });
  }

  return observations;
}
