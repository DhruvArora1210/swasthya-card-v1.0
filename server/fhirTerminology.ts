/**
 * FHIR Standard Terminology Mapping Engine
 * 
 * Provides verified standard clinical coding (SNOMED CT, LOINC, HL7)
 * for FHIR R4 Bundle generation without fabricating medical codes.
 * 
 * When a concept is not mapped to a verified standard code, it safely
 * preserves the original clinical text and annotates the resource with
 * an explicit "PENDING_OFFICIAL_SANDBOX_MAPPING" status extension.
 */

export interface TerminologyCoding {
  system: string;
  code: string;
  display: string;
}

export interface CodeableConceptResult {
  coding?: TerminologyCoding[];
  text: string;
  extension?: Array<{
    url: string;
    valueString: string;
  }>;
}

// 1. Verified SNOMED CT Mapping for Common Clinical Conditions
const SNOMED_CONDITION_MAP: Record<string, TerminologyCoding> = {
  "type 2 diabetes": {
    system: "http://snomed.info/sct",
    code: "44054006",
    display: "Type 2 diabetes mellitus",
  },
  "diabetes": {
    system: "http://snomed.info/sct",
    code: "73211009",
    display: "Diabetes mellitus",
  },
  "hypertension": {
    system: "http://snomed.info/sct",
    code: "38341003",
    display: "Hypertensive disorder",
  },
  "essential hypertension": {
    system: "http://snomed.info/sct",
    code: "59621000",
    display: "Essential hypertension",
  },
  "asthma": {
    system: "http://snomed.info/sct",
    code: "195967001",
    display: "Asthma",
  },
  "bronchial asthma": {
    system: "http://snomed.info/sct",
    code: "195967001",
    display: "Asthma",
  },
  "dengue fever": {
    system: "http://snomed.info/sct",
    code: "38362002",
    display: "Dengue",
  },
  "coronary artery disease": {
    system: "http://snomed.info/sct",
    code: "53741008",
    display: "Coronary arteriosclerosis",
  },
  "chronic kidney disease": {
    system: "http://snomed.info/sct",
    code: "709044004",
    display: "Chronic kidney disease",
  },
  "acute respiratory infection": {
    system: "http://snomed.info/sct",
    code: "54150009",
    display: "Lower respiratory tract infection",
  },
  "tuberculosis": {
    system: "http://snomed.info/sct",
    code: "56717001",
    display: "Tuberculosis",
  },
};

// 2. Verified SNOMED CT Mapping for Common Critical Allergies
const SNOMED_ALLERGY_MAP: Record<string, TerminologyCoding> = {
  "penicillin": {
    system: "http://snomed.info/sct",
    code: "373270004",
    display: "Penicillin -substance-",
  },
  "sulfonamides": {
    system: "http://snomed.info/sct",
    code: "91936005",
    display: "Sulfonamide -substance-",
  },
  "sulfa": {
    system: "http://snomed.info/sct",
    code: "91936005",
    display: "Sulfonamide -substance-",
  },
  "aspirin": {
    system: "http://snomed.info/sct",
    code: "387207008",
    display: "Aspirin -substance-",
  },
  "peanut": {
    system: "http://snomed.info/sct",
    code: "91175000",
    display: "Peanut -substance-",
  },
  "latex": {
    system: "http://snomed.info/sct",
    code: "111088007",
    display: "Latex -substance-",
  },
  "iodine": {
    system: "http://snomed.info/sct",
    code: "55075008",
    display: "Iodine -substance-",
  },
  "nsaids": {
    system: "http://snomed.info/sct",
    code: "372665008",
    display: "Non-steroidal anti-inflammatory agent",
  },
};

// 3. Verified SNOMED CT / INN Mapping for Common Active Medications
const SNOMED_MEDICATION_MAP: Record<string, TerminologyCoding> = {
  "metformin": {
    system: "http://snomed.info/sct",
    code: "372567009",
    display: "Metformin",
  },
  "amlodipine": {
    system: "http://snomed.info/sct",
    code: "386864001",
    display: "Amlodipine",
  },
  "atorvastatin": {
    system: "http://snomed.info/sct",
    code: "387584000",
    display: "Atorvastatin",
  },
  "salbutamol": {
    system: "http://snomed.info/sct",
    code: "372897005",
    display: "Salbutamol",
  },
  "albuterol": {
    system: "http://snomed.info/sct",
    code: "372897005",
    display: "Salbutamol",
  },
  "paracetamol": {
    system: "http://snomed.info/sct",
    code: "387517004",
    display: "Paracetamol",
  },
  "acetaminophen": {
    system: "http://snomed.info/sct",
    code: "387517004",
    display: "Paracetamol",
  },
  "insulin": {
    system: "http://snomed.info/sct",
    code: "372566000",
    display: "Insulin",
  },
  "losartan": {
    system: "http://snomed.info/sct",
    code: "386858008",
    display: "Losartan",
  },
};

// 4. Verified LOINC Mapping for Common Vital Signs & Laboratory Observations
const LOINC_OBSERVATION_MAP: Record<string, TerminologyCoding> = {
  "blood pressure": {
    system: "http://loinc.org",
    code: "85354-9",
    display: "Blood pressure panel with all children optional",
  },
  "systolic blood pressure": {
    system: "http://loinc.org",
    code: "8480-6",
    display: "Systolic blood pressure",
  },
  "diastolic blood pressure": {
    system: "http://loinc.org",
    code: "8462-4",
    display: "Diastolic blood pressure",
  },
  "heart rate": {
    system: "http://loinc.org",
    code: "8867-4",
    display: "Heart rate",
  },
  "pulse": {
    system: "http://loinc.org",
    code: "8867-4",
    display: "Heart rate",
  },
  "fasting blood sugar": {
    system: "http://loinc.org",
    code: "1558-6",
    display: "Fasting glucose [Mass/volume] in Serum or Plasma",
  },
  "fasting glucose": {
    system: "http://loinc.org",
    code: "1558-6",
    display: "Fasting glucose [Mass/volume] in Serum or Plasma",
  },
  "blood glucose": {
    system: "http://loinc.org",
    code: "2339-0",
    display: "Glucose [Mass/volume] in Blood",
  },
  "hba1c": {
    system: "http://loinc.org",
    code: "4548-4",
    display: "Hemoglobin A1c/Hemoglobin.total in Blood",
  },
  "glycated hemoglobin": {
    system: "http://loinc.org",
    code: "4548-4",
    display: "Hemoglobin A1c/Hemoglobin.total in Blood",
  },
  "spo2": {
    system: "http://loinc.org",
    code: "59408-5",
    display: "Oxygen saturation in Arterial blood by Pulse oximetry",
  },
  "oxygen saturation": {
    system: "http://loinc.org",
    code: "59408-5",
    display: "Oxygen saturation in Arterial blood by Pulse oximetry",
  },
  "body temperature": {
    system: "http://loinc.org",
    code: "8310-5",
    display: "Body temperature",
  },
  "temperature": {
    system: "http://loinc.org",
    code: "8310-5",
    display: "Body temperature",
  },
  "body weight": {
    system: "http://loinc.org",
    code: "29463-7",
    display: "Body weight",
  },
  "weight": {
    system: "http://loinc.org",
    code: "29463-7",
    display: "Body weight",
  },
  "body height": {
    system: "http://loinc.org",
    code: "8302-2",
    display: "Body height",
  },
  "height": {
    system: "http://loinc.org",
    code: "8302-2",
    display: "Body height",
  },
  "platelet count": {
    system: "http://loinc.org",
    code: "777-3",
    display: "Platelets [#/volume] in Blood by Automated count",
  },
  "serum creatinine": {
    system: "http://loinc.org",
    code: "2160-0",
    display: "Creatinine [Mass/volume] in Serum or Plasma",
  },
  "total cholesterol": {
    system: "http://loinc.org",
    code: "2093-3",
    display: "Cholesterol [Mass/volume] in Serum or Plasma",
  },
};

/**
 * Normalizes input clinical terms for dictionary lookup
 */
function normalizeTerm(term: string): string {
  return term.toLowerCase().trim().replace(/[^\w\s]/g, " ").replace(/\s+/g, " ");
}

/**
 * Maps a clinical condition name to a verified SNOMED CT CodeableConcept
 */
export function mapConditionToFhirConcept(name: string): CodeableConceptResult {
  const norm = normalizeTerm(name);
  
  // Exact or prefix match in verified SNOMED CT condition map
  for (const [key, coding] of Object.entries(SNOMED_CONDITION_MAP)) {
    if (norm === key || norm.includes(key)) {
      return {
        coding: [coding],
        text: name,
      };
    }
  }

  // Safe fallback without fabricating medical codes
  return {
    text: name,
    extension: [
      {
        url: "https://nrces.in/ndhm/fhir/r4/StructureDefinition/terminology-mapping-status",
        valueString: "PENDING_OFFICIAL_SANDBOX_MAPPING",
      },
    ],
  };
}

/**
 * Maps an allergen name to a verified SNOMED CT CodeableConcept
 */
export function mapAllergyToFhirConcept(allergen: string): CodeableConceptResult {
  const norm = normalizeTerm(allergen);

  for (const [key, coding] of Object.entries(SNOMED_ALLERGY_MAP)) {
    if (norm === key || norm.includes(key)) {
      return {
        coding: [coding],
        text: allergen,
      };
    }
  }

  return {
    text: allergen,
    extension: [
      {
        url: "https://nrces.in/ndhm/fhir/r4/StructureDefinition/terminology-mapping-status",
        valueString: "PENDING_OFFICIAL_SANDBOX_MAPPING",
      },
    ],
  };
}

/**
 * Maps a medication name to a verified SNOMED CT CodeableConcept
 */
export function mapMedicationToFhirConcept(medName: string): CodeableConceptResult {
  const norm = normalizeTerm(medName);

  for (const [key, coding] of Object.entries(SNOMED_MEDICATION_MAP)) {
    if (norm === key || norm.includes(key)) {
      return {
        coding: [coding],
        text: medName,
      };
    }
  }

  return {
    text: medName,
    extension: [
      {
        url: "https://nrces.in/ndhm/fhir/r4/StructureDefinition/terminology-mapping-status",
        valueString: "PENDING_OFFICIAL_SANDBOX_MAPPING",
      },
    ],
  };
}

/**
 * Maps a vital sign or laboratory metric to a verified LOINC CodeableConcept
 */
export function mapObservationToFhirConcept(metricName: string): CodeableConceptResult {
  const norm = normalizeTerm(metricName);

  for (const [key, coding] of Object.entries(LOINC_OBSERVATION_MAP)) {
    if (norm === key || norm.includes(key)) {
      return {
        coding: [coding],
        text: metricName,
      };
    }
  }

  return {
    text: metricName,
    extension: [
      {
        url: "https://nrces.in/ndhm/fhir/r4/StructureDefinition/terminology-mapping-status",
        valueString: "PENDING_OFFICIAL_SANDBOX_MAPPING",
      },
    ],
  };
}
