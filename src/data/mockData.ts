import { Patient, Hospital, MedicalRecord, GovernmentScheme, HealthAlert, EmergencyAccessLog, ConsentRecord } from '../types';

export const MOCK_PATIENTS: Patient[] = [
  {
    id: 'pat_001',
    abhaId: 'DEMO-9148-2139-2918',
    abhaAddress: 'ramesh.sharma.demo@abdm',
    fullName: 'Ramesh Kumar Sharma',
    gender: 'Male',
    dateOfBirth: '1972-04-14',
    age: 54,
    phone: '+91 98101 23456',
    email: 'ramesh.sharma72@email.com',
    address: {
      line: 'H-42, Sector 14, Rohini',
      district: 'North West Delhi',
      state: 'Delhi',
      pinCode: '110085',
    },
    householdIncomeAnnual: 240000, // ₹2.4 Lakh
    rationCardType: 'BPL',
    disabilityStatus: false,
    familyDependentsCount: 4,
    swasthyaHealthScore: 78,
    scoreFactors: {
      regularMonitoring: 24, // out of 30
      chronicManagement: 22, // out of 30
      preventiveVaccination: 18, // out of 20
      healthRecordCompleteness: 14, // out of 20
    },
    emergencyProfile: {
      id: 'emg_001',
      patientId: 'pat_001',
      emergencyToken: 'DEMO-EMG-TOK-9824F1',
      tokenCreatedAt: '2026-08-01T08:00:00Z',
      tokenExpiresAt: '2027-08-01T08:00:00Z',
      bloodGroup: 'O+',
      criticalAllergies: [
        {
          allergen: 'Penicillin & Amoxicillin',
          severity: 'Life-Threatening',
          reaction: 'Anaphylaxis, severe broncho-constriction',
        },
        {
          allergen: 'Diclofenac (NSAID)',
          severity: 'Severe',
          reaction: 'Acute urticaria and severe gastric bleeding risk',
        },
      ],
      chronicConditions: [
        {
          name: 'Type 2 Diabetes Mellitus',
          diagnosedYear: 2018,
          notes: 'Insulin-independent, managed with Metformin & diet',
        },
        {
          name: 'Essential Hypertension (Stage 1)',
          diagnosedYear: 2020,
          notes: 'Controlled on Telmisartan 40mg once daily',
        },
        {
          name: 'Coronary Artery Stent (LAD)',
          diagnosedYear: 2022,
          notes: 'Drug-eluting stent placed at Apex Hospital (Demo). On maintenance antiplatelet.',
        },
      ],
      criticalMedications: [
        {
          name: 'Tab Telmisartan',
          dosage: '40 mg',
          frequency: '1 tablet daily (Morning)',
          criticalFor: 'Blood Pressure regulation & renal protection',
        },
        {
          name: 'Tab Metformin Hydrochloride',
          dosage: '500 mg',
          frequency: '1 tablet twice daily (After meals)',
          criticalFor: 'Glycemic control in Type 2 Diabetes',
        },
        {
          name: 'Tab Ecosprin (Aspirin)',
          dosage: '75 mg',
          frequency: '1 tablet once daily after lunch',
          criticalFor: 'Post-stent coronary thrombosis prevention',
        },
      ],
      emergencyContacts: [
        {
          name: 'Sunita Sharma',
          relation: 'Spouse',
          phone: '+91 98101 23457',
          isPrimary: true,
        },
        {
          name: 'Aarav Sharma',
          relation: 'Son',
          phone: '+91 99201 88472',
          isPrimary: false,
        },
      ],
      organDonorStatus: true,
      pacemakerOrImplant: 'Coronary Stent in LAD (2022, Non-magnetic)',
      specialEmergencyInstructions: 'Avoid penicillin family antibiotics strictly. In case of acute hypoglycemia, administer oral glucose if conscious.',
    },
  },
  {
    id: 'pat_002',
    abhaId: 'DEMO-9111-9283-5501',
    abhaAddress: 'shanti.devi.demo@abdm',
    fullName: 'Smt. Shanti Devi',
    gender: 'Female',
    dateOfBirth: '1959-09-12',
    age: 67,
    phone: '+91 94140 88219',
    address: {
      line: 'Village Ramgarh, Post Sanganer',
      district: 'Jaipur',
      state: 'Rajasthan',
      pinCode: '302001',
    },
    householdIncomeAnnual: 120000, // ₹1.2 Lakh (BPL)
    rationCardType: 'AAY', // Antyodaya Anna Yojana
    disabilityStatus: true,
    disabilityPercentage: 45,
    familyDependentsCount: 3,
    swasthyaHealthScore: 82,
    scoreFactors: {
      regularMonitoring: 26,
      chronicManagement: 24,
      preventiveVaccination: 18,
      healthRecordCompleteness: 14,
    },
    emergencyProfile: {
      id: 'emg_002',
      patientId: 'pat_002',
      emergencyToken: 'DEMO-EMG-TOK-4419A7',
      tokenCreatedAt: '2026-07-15T09:30:00Z',
      tokenExpiresAt: '2027-07-15T09:30:00Z',
      bloodGroup: 'B+',
      criticalAllergies: [
        {
          allergen: 'Sulfa Drugs (Sulfonamides)',
          severity: 'Severe',
          reaction: 'Severe skin peeling, Steven-Johnson syndrome risk',
        },
      ],
      chronicConditions: [
        {
          name: 'Severe Bilateral Knee Osteoarthritis',
          diagnosedYear: 2019,
          notes: 'Reduced mobility, requires walking aid support',
        },
        {
          name: 'Age-Related Macular Degeneration & Cataract (Left Eye)',
          diagnosedYear: 2023,
          notes: 'Post-op cataract intraocular lens right eye in 2024',
        },
      ],
      criticalMedications: [
        {
          name: 'Tab Calcium + Vitamin D3',
          dosage: '500mg / 250IU',
          frequency: 'Once daily',
          criticalFor: 'Bone mineral density support',
        },
        {
          name: 'Tab Paracetamol (SOS)',
          dosage: '650 mg',
          frequency: 'As needed for joint inflammation',
          criticalFor: 'Pain management',
        },
      ],
      emergencyContacts: [
        {
          name: 'Maheshwar Meena',
          relation: 'Son',
          phone: '+91 94140 88220',
          isPrimary: true,
        },
      ],
      organDonorStatus: false,
      specialEmergencyInstructions: 'Patient has severe hearing loss in right ear. Please speak clearly in Hindi facing her.',
    },
  },
];

export const MOCK_HOSPITALS: Hospital[] = [
  {
    id: 'hosp_001',
    name: 'National Apex Hospital — DEMO',
    hfrId: 'HFR-DEMO-APEX-001',
    type: 'Public / Apex Institute',
    city: 'New Delhi',
    state: 'Delhi',
    isVerifiedMock: true,
    activeDoctor: {
      name: 'Dr. Aditi Mehra — General Medicine (Demo)',
      regNumber: 'MCI-DEMO-2015-8839',
      department: 'Department of General Medicine & Diabetology',
    },
  },
  {
    id: 'hosp_002',
    name: 'District Civil Hospital — DEMO',
    hfrId: 'HFR-DEMO-DCH-042',
    type: 'District Hospital',
    city: 'Jaipur',
    state: 'Rajasthan',
    isVerifiedMock: true,
    activeDoctor: {
      name: 'Dr. Rajesh Verma — Cardiology (Demo)',
      regNumber: 'RMC-DEMO-2011-3091',
      department: 'Orthopaedics & Emergency Trauma',
    },
  },
  {
    id: 'hosp_003',
    name: 'CityCare Super Specialty Hospital — DEMO',
    hfrId: 'HFR-DEMO-CITYCARE-109',
    type: 'Empanelled Private Hospital',
    city: 'New Delhi',
    state: 'Delhi',
    isVerifiedMock: true,
    activeDoctor: {
      name: 'Dr. Vikas Khanna — Critical Care (Demo)',
      regNumber: 'DMC-DEMO-2008-1940',
      department: 'Cardiovascular Thoracic Surgery',
    },
  },
];

export const INITIAL_MEDICAL_RECORDS: MedicalRecord[] = [
  {
    id: 'rec_001',
    patientId: 'pat_001',
    title: 'Glycated Hemoglobin (HbA1c) & Fasting Blood Sugar Panel',
    category: 'lab-report',
    hospitalName: 'National Apex Hospital — DEMO',
    hospitalId: 'hosp_001',
    doctorName: 'Dr. Aditi Mehra — General Medicine (Demo)',
    doctorRegistration: 'MCI-DEMO-2015-8839',
    date: '2026-08-10',
    isVerified: true,
    verificationHash: 'sha256:4f8e91c0b329ad01f893e3810a9b2019488a0e28f2',
    rawClinicalText: `NATIONAL APEX HOSPITAL — DEMO, NEW DELHI
DEPARTMENT OF BIOCHEMISTRY & ENDOCRINOLOGY [SIMULATED DATA]
Patient Name: Ramesh Kumar Sharma | Age/Gender: 54 Y / Male | ABHA: DEMO-9148-2139-2918
Date of Collection: 10-AUG-2026 07:45 AM | Specimen: Fluoride Plasma & Whole Blood EDTA

TEST RESULTS:
1. Fasting Blood Glucose: 158 mg/dL [Reference: 70 - 99 mg/dL] -> ELEVATED
2. Glycated Hemoglobin (HbA1c): 8.1 % [Reference: < 5.7% Normal, 5.7-6.4% Prediabetes, >=6.5% Diabetic] -> ELEVATED
3. Estimated Average Glucose (eAG): 186 mg/dL
4. Serum Creatinine: 1.02 mg/dL [Reference: 0.70 - 1.30 mg/dL] -> NORMAL
5. eGFR: 88 mL/min/1.73m2 -> STABLE

Clinical Note: Glycemic control is suboptimal over the last quarter. Patient advised to maintain dietary carb restriction, brisk walking 40 mins/day, and continue Metformin 500mg BD. Follow up in 3 months.`,
    aiSummary: {
      summary: 'Your 3-month average blood sugar (HbA1c) is 8.1%, which is above the standard target range of under 7.0% for managed diabetes. Fasting glucose is also elevated at 158 mg/dL, while your kidney function markers (Creatinine and eGFR) remain healthy and normal.',
      keyFindings: [
        'HbA1c level: 8.1% (elevated 3-month sugar average)',
        'Fasting Blood Sugar: 158 mg/dL (higher than normal fasting baseline)',
        'Kidney function indicators (Creatinine 1.02 mg/dL) are in the safe normal zone',
      ],
      extractedVitals: [
        { metric: 'HbA1c', value: '8.1 %', referenceRange: '< 5.7 % (Normal), < 7.0 % (Diabetic Target)', status: 'Elevated' },
        { metric: 'Fasting Blood Glucose', value: '158 mg/dL', referenceRange: '70 - 99 mg/dL', status: 'Elevated' },
        { metric: 'Serum Creatinine', value: '1.02 mg/dL', referenceRange: '0.70 - 1.30 mg/dL', status: 'Normal' },
        { metric: 'eGFR', value: '88 mL/min', referenceRange: '> 60 mL/min', status: 'Normal' },
      ],
      flaggedObservations: [
        'Suboptimal glycemic control indicates potential need for lifestyle or dosage review.',
        'No signs of diabetic nephropathy on current renal panel.',
      ],
      suggestedFollowUpQuestions: [
        'Does my daily Metformin dosage need review or timing adjustments?',
        'Should I consult a clinical nutritionist for a structured diabetic meal plan?',
        'Should I monitor post-prandial (after-meal) sugar levels at home weekly?',
      ],
      disclaimer: 'AI-generated educational summary. Not a medical diagnosis. Medical decisions must always be made by a certified doctor / healthcare professional.',
      generatedAt: '2026-08-10T11:20:00Z',
      modelUsed: 'gemini-3.7-flash',
    },
    confidentialityLevel: 'General',
  },
  {
    id: 'rec_002',
    patientId: 'pat_001',
    title: 'Comprehensive Lipid Profile & Cardiovascular Surveillance',
    category: 'lab-report',
    hospitalName: 'CityCare Super Specialty Hospital — DEMO',
    hospitalId: 'hosp_003',
    doctorName: 'Dr. Vikas Khanna — Critical Care (Demo)',
    doctorRegistration: 'DMC-DEMO-2008-1940',
    date: '2026-05-18',
    isVerified: true,
    verificationHash: 'sha256:7c91a029fe88390bba1290382f1903e1a84f39c',
    rawClinicalText: `CITYCARE SUPER SPECIALTY HOSPITAL — DEMO, NEW DELHI
CARDIOLOGY CLINIC & PATHOLOGY DIVISION [SIMULATED DATA]
Patient: Ramesh Kumar Sharma | Age: 54 / M | Ref: Post-PTCA Surveillance | ABHA: DEMO-9148-2139-2918
Date: 18-MAY-2026

LIPID PANEL:
- Total Serum Cholesterol: 218 mg/dL [Desirable: < 200 mg/dL] -> BORDERLINE HIGH
- Triglycerides: 184 mg/dL [Normal: < 150 mg/dL] -> ELEVATED
- HDL Cholesterol ('Good'): 42 mg/dL [Target: > 40 mg/dL] -> ACCEPTABLE
- LDL Cholesterol ('Bad'): 139 mg/dL [Post-Stent Target: < 70 mg/dL] -> ELEVATED
- VLDL Cholesterol: 37 mg/dL
- Total / HDL Ratio: 5.19

Impression: LDL is above post-angioplasty secondary prevention target (< 70 mg/dL). Initiated Rosuvastatin 10mg HS. Re-check in 6 months.`,
    aiSummary: {
      summary: 'Your lipid profile shows elevated LDL ("bad") cholesterol at 139 mg/dL and Triglycerides at 184 mg/dL. Because of your previous coronary stent, doctors recommend keeping LDL under stricter targets (<70 mg/dL) to safeguard blood vessels.',
      keyFindings: [
        'Total Cholesterol: 218 mg/dL (mild elevation)',
        'LDL Cholesterol: 139 mg/dL (requires tighter control post-stent)',
        'Triglycerides: 184 mg/dL (elevated blood fats)',
        'Doctor initiated Rosuvastatin 10mg statin therapy for arterial protection',
      ],
      extractedVitals: [
        { metric: 'Total Cholesterol', value: '218 mg/dL', referenceRange: '< 200 mg/dL', status: 'Elevated' },
        { metric: 'LDL Cholesterol', value: '139 mg/dL', referenceRange: '< 70 mg/dL (Post-Stent Target)', status: 'Elevated' },
        { metric: 'Triglycerides', value: '184 mg/dL', referenceRange: '< 150 mg/dL', status: 'Elevated' },
        { metric: 'HDL Cholesterol', value: '42 mg/dL', referenceRange: '> 40 mg/dL', status: 'Normal' },
      ],
      flaggedObservations: [
        'LDL remains above cardiological guidelines for patients with past coronary intervention.',
      ],
      suggestedFollowUpQuestions: [
        'How often should lipid levels be retested after starting statins?',
        'Are there specific dietary fats I should strictly substitute?',
      ],
      disclaimer: 'AI-generated educational summary. Not a medical diagnosis. Medical decisions must always be made by a certified doctor / healthcare professional.',
      generatedAt: '2026-05-18T14:45:00Z',
      modelUsed: 'gemini-3.7-flash',
    },
    confidentialityLevel: 'General',
  },
  {
    id: 'rec_003',
    patientId: 'pat_001',
    title: 'Post-PTCA Annual Cardiology Review & 2D Echocardiography',
    category: 'consultation-note',
    hospitalName: 'National Apex Hospital — DEMO',
    hospitalId: 'hosp_001',
    doctorName: 'Dr. Aditi Mehra — General Medicine (Demo)',
    doctorRegistration: 'MCI-DEMO-2015-8839',
    date: '2026-02-14',
    isVerified: true,
    verificationHash: 'sha256:91b29a882001cfa77182903102bbef73199c0a',
    rawClinicalText: `NATIONAL APEX HOSPITAL — DEMO CARDIOTHORACIC CENTRE - OPD NOTE [SIMULATED]
Patient: Ramesh Kumar Sharma | ABHA: DEMO-9148-2139-2918
Date: 14-FEB-2026 | Doctor: Dr. Aditi Mehra — General Medicine (Demo)

CLINICAL EVALUATION:
- Resting Blood Pressure: 132/84 mmHg
- Pulse: 72 bpm, regular
- SpO2: 99% on room air
- 2D Echo: Left Ventricular Ejection Fraction (LVEF) 58% (Normal systolic function). No regional wall motion abnormality (RWMA) at rest. No valvular regurgitation. Stent in proximal LAD patent without ischemic recurrence.
- NYHA Class: Class I (Asymptomatic during routine activities).

PLAN:
1. Continue Tab Ecosprin 75mg OD
2. Continue Tab Telmisartan 40mg OD
3. Strict adherence to non-smoking and low sodium diet (<3g/day)
4. Annual follow-up scheduled for Feb 2027.`,
    aiSummary: {
      summary: 'Your annual heart review is very reassuring. The 2D Echocardiogram shows healthy heart pumping strength (LVEF 58%) and no signs of blood flow restriction around your coronary stent. You remain in NYHA Class I (no symptoms during normal daily activities).',
      keyFindings: [
        'Heart pumping efficiency (Ejection Fraction): 58% (Healthy & normal)',
        'Coronary stent is functioning well without signs of blockage',
        'Blood pressure is well regulated at 132/84 mmHg',
      ],
      extractedVitals: [
        { metric: 'LV Ejection Fraction (LVEF)', value: '58 %', referenceRange: '52 - 72 %', status: 'Normal' },
        { metric: 'Blood Pressure', value: '132/84 mmHg', referenceRange: '< 130/80 mmHg', status: 'Normal' },
        { metric: 'Pulse Rate', value: '72 bpm', referenceRange: '60 - 100 bpm', status: 'Normal' },
        { metric: 'SpO2 Oxygen', value: '99 %', referenceRange: '95 - 100 %', status: 'Normal' },
      ],
      flaggedObservations: [
        'Stable cardiac recovery with excellent functional capacity.',
      ],
      suggestedFollowUpQuestions: [
        'Can I gradually increase my aerobic exercise intensity?',
      ],
      disclaimer: 'AI-generated educational summary. Not a medical diagnosis. Medical decisions must always be made by a certified doctor / healthcare professional.',
      generatedAt: '2026-02-14T16:00:00Z',
      modelUsed: 'gemini-3.7-flash',
    },
    confidentialityLevel: 'General',
  },
];

export const MOCK_SCHEMES: GovernmentScheme[] = [
  {
    id: 'sch_001',
    schemeCode: 'AB-PMJAY',
    title: 'Ayushman Bharat Pradhan Mantri Jan Arogya Yojana (PM-JAY)',
    ministry: 'National Health Authority (NHA), Ministry of Health & Family Welfare',
    level: 'Central',
    maxFinancialBenefit: '₹5,00,000 / family / year',
    benefitsSummary: 'Cashless and paperless access to secondary and tertiary healthcare hospitalisation across 27,000+ empanelled public and private hospitals across India.',
    requiredDocuments: [
      'Aadhaar Card of head of family and members',
      'Ration Card (BPL / Antyodaya / State Food Security)',
      'Income Certificate issued by Revenue Authority (if applicable)',
      'Active Mobile Number linked to Aadhaar',
    ],
    rules: [
      {
        field: 'annualHouseholdIncome',
        operator: 'lte',
        value: 300000,
        ruleExplanation: 'Annual household income must be ≤ ₹3,00,000 or registered under BPL / SECC deprivation criteria.',
      },
      {
        field: 'rationCardType',
        operator: 'in',
        value: ['BPL', 'AAY'],
        ruleExplanation: 'Must possess a verified BPL or Antyodaya (AAY) Ration Card or state equivalent priority card.',
      },
    ],
    officialPortalUrl: 'https://pmjay.gov.in',
    officialSourceLabel: 'National Health Authority Portal (pmjay.gov.in)',
    category: 'Hospitalisation Cover',
  },
  {
    id: 'sch_002',
    schemeCode: 'RVY-SENIOR',
    title: 'Rashtriya Vayoshri Yojana (RVY)',
    ministry: 'Ministry of Social Justice & Empowerment, Govt of India',
    level: 'Central',
    maxFinancialBenefit: '100% Free Physical Assisted Living Devices',
    benefitsSummary: 'Free provision of assisted living devices (walking sticks, elbow crutches, walkers, hearing aids, wheelchairs, artificial teeth, and spectacles) to senior citizens.',
    requiredDocuments: [
      'Age Proof (Aadhaar / Voter ID showing age ≥ 60 years)',
      'BPL Ration Card or Certificate of Income from District Authority (< ₹15,000/month)',
      'Medical Certificate certifying disability/physical infirmity from Govt Doctor',
    ],
    rules: [
      {
        field: 'age',
        operator: 'gte',
        value: 60,
        ruleExplanation: 'Applicant must be a senior citizen aged 60 years or above.',
      },
      {
        field: 'annualHouseholdIncome',
        operator: 'lte',
        value: 180000,
        ruleExplanation: 'Monthly household income must not exceed ₹15,000 (Annual ≤ ₹1,80,000).',
      },
      {
        field: 'rationCardType',
        operator: 'in',
        value: ['BPL', 'AAY'],
        ruleExplanation: 'Belong to Below Poverty Line (BPL) category.',
      },
    ],
    officialPortalUrl: 'https://socialjustice.gov.in/schemes/73',
    officialSourceLabel: 'Ministry of Social Justice & Empowerment Portal',
    category: 'Senior Citizen Aid',
  },
  {
    id: 'sch_003',
    schemeCode: 'PMMVY-MATERNAL',
    title: 'Pradhan Mantri Matru Vandana Yojana (PMMVY)',
    ministry: 'Ministry of Women and Child Development',
    level: 'Central',
    maxFinancialBenefit: '₹5,00,0 to ₹6,000 Direct Benefit Cash Transfer',
    benefitsSummary: 'Direct conditional cash transfer in installments to pregnant women and lactating mothers for first and second live child to improve nutritional intake.',
    requiredDocuments: [
      'MCP (Mother and Child Protection) Card with ANC registration stamp',
      'Aadhaar card of Beneficiary and Husband',
      'Bank / Post Office account linked to Aadhaar (DBT enabled)',
    ],
    rules: [
      {
        field: 'gender',
        operator: 'eq',
        value: 'Female',
        ruleExplanation: 'Beneficiary must be female (pregnant or lactating mother).',
      },
      {
        field: 'age',
        operator: 'gte',
        value: 19,
        ruleExplanation: 'Mother must be 19 years of age or older at time of pregnancy registration.',
      },
    ],
    officialPortalUrl: 'https://pmmvy.wcd.gov.in',
    officialSourceLabel: 'Ministry of Women & Child Development (pmmvy.wcd.gov.in)',
    category: 'Maternal Health',
  },
  {
    id: 'sch_004',
    schemeCode: 'STATE-CHIRANJEEVI',
    title: 'Mukhyamantri Ayushman Arogya Yojana (State Health Cover)',
    ministry: 'Department of Medical, Health & Family Welfare, Govt of Rajasthan',
    level: 'State',
    applicableStates: ['Rajasthan'],
    maxFinancialBenefit: 'Up to ₹25,00,000 / family / year',
    benefitsSummary: 'Comprehensive cashless inpatient treatment for general and critical illnesses, organ transplants, and cancer care in empanelled state hospitals.',
    requiredDocuments: [
      'Jan Aadhaar Card / Rajasthan Resident Registration',
      'Aadhaar Card of all family members',
      'Ration Card / BPL certification',
    ],
    rules: [
      {
        field: 'state',
        operator: 'eq',
        value: 'Rajasthan',
        ruleExplanation: 'Must be a bona fide resident of the state with valid Jan Aadhaar.',
      },
    ],
    officialPortalUrl: 'https://chiranjeevi.rajasthan.gov.in',
    officialSourceLabel: 'State Health Authority Rajasthan',
    category: 'Hospitalisation Cover',
  },
];

export const MOCK_HEALTH_ALERTS: HealthAlert[] = [
  {
    id: 'alt_001',
    pinCode: '110085',
    district: 'North West Delhi (Rohini)',
    state: 'Delhi',
    disease: 'Dengue & Vector-Borne Fever (Simulated)',
    trend: 'Increasing',
    severity: 'High',
    reportedCasesCount: 142,
    reportedDate: '2026-08-22',
    publicAdvisory: 'Vector density spike observed post-monsoon showers. Residents are advised to drain stagnant water from air coolers, flower pots, and overhead containers every Sunday.',
    recommendedActions: [
      'Apply DEET / Picaridin mosquito repellents during early morning and late afternoon hours',
      'Use full-sleeve clothing and bed nets for infants and seniors',
      'Seek prompt NS1 antigen / Platelet count testing at nearest Mohalla Clinic or UPHC if high fever persists > 48 hours',
      'Do NOT self-medicate with Aspirin or Brufen (Ibuprofen) due to bleeding risk',
    ],
    isSimulatedDemo: true,
  },
  {
    id: 'alt_002',
    pinCode: '302001',
    district: 'Jaipur Central',
    state: 'Rajasthan',
    disease: 'Heat Exhaustion & Seasonal Dehydration (Simulated)',
    trend: 'Stable',
    severity: 'Moderate',
    reportedCasesCount: 68,
    reportedDate: '2026-08-20',
    publicAdvisory: 'Elevated daytime temperatures reaching 41°C. Elderly citizens and outdoor workers should consume adequate oral rehydration solutions (ORS) and buttermilk.',
    recommendedActions: [
      'Maintain daily hydration: drink at least 3 litres of water / lemon water',
      'Avoid unshaded direct sun exposure between 12:00 PM and 3:30 PM',
      'Consult PHC immediately for symptoms of confusion, muscle cramps, or dizziness',
    ],
    isSimulatedDemo: true,
  },
  {
    id: 'alt_003',
    pinCode: '400001',
    district: 'South Mumbai',
    state: 'Maharashtra',
    disease: 'Leptospirosis & Waterborne Gastroenteritis (Simulated)',
    trend: 'Decreasing',
    severity: 'Low',
    reportedCasesCount: 23,
    reportedDate: '2026-08-19',
    publicAdvisory: 'Following water logging receding, prophylactic Doxycycline administered in high-risk zones. Drink boiled or filtered water.',
    recommendedActions: [
      'Avoid wading through stagnant flood waters barefoot',
      'Wash limbs thoroughly with soap water if exposed to roadside puddles',
    ],
    isSimulatedDemo: true,
  },
  {
    id: 'alt_004',
    pinCode: '560001',
    district: 'Bengaluru Urban',
    state: 'Karnataka',
    disease: 'H3N2 Influenza & Upper Respiratory Infection (Simulated)',
    trend: 'Increasing',
    severity: 'Moderate',
    reportedCasesCount: 94,
    reportedDate: '2026-08-24',
    publicAdvisory: 'Seasonal viral flu cases climbing with sudden temperature drops. Practice cough etiquette and mask in crowded public transit.',
    recommendedActions: [
      'Frequent hand hygiene with soap or alcohol sanitizer',
      'High-risk individuals with chronic asthma or COPD should consider seasonal flu vaccination',
    ],
    isSimulatedDemo: true,
  },
];

export const MOCK_EMERGENCY_LOGS: EmergencyAccessLog[] = [
  {
    id: 'log_001',
    patientId: 'pat_001',
    emergencyToken: 'DEMO-EMG-TOK-9824F1',
    timestamp: '2026-08-15T14:32:10Z',
    accessedByRole: 'ED Doctor',
    facilityOrUnit: 'National Apex Hospital — DEMO (Emergency Dept, Trauma Room 4)',
    locationPincode: '110029',
    reasonForAccess: 'Patient presented with acute giddiness following traffic incident',
    dataExposedLevel: 'Emergency Critical Profile Only (Minimal Disclosure)',
  },
  {
    id: 'log_002',
    patientId: 'pat_001',
    emergencyToken: 'DEMO-EMG-TOK-9824F1',
    timestamp: '2026-06-02T19:14:05Z',
    accessedByRole: 'Paramedic / 108 Ambulance',
    facilityOrUnit: 'CAT Ambulance Unit DL-108-DEMO',
    locationPincode: '110085',
    reasonForAccess: 'Immediate triage blood group and drug allergy verification',
    dataExposedLevel: 'Emergency Critical Profile Only (Minimal Disclosure)',
  },
];

export const MOCK_CONSENTS: ConsentRecord[] = [
  {
    id: 'con_001',
    patientId: 'pat_001',
    requestedByHospital: 'National Apex Hospital — DEMO',
    purpose: 'Routine Consultation',
    recordsShared: ['rec_001', 'rec_003'],
    grantedAt: '2026-08-10T07:30:00Z',
    expiresAt: '2026-09-10T07:30:00Z',
    status: 'Active',
  },
  {
    id: 'con_002',
    patientId: 'pat_001',
    requestedByHospital: 'CityCare Super Specialty Hospital — DEMO',
    purpose: 'Diagnostic Review',
    recordsShared: ['rec_002'],
    grantedAt: '2026-05-18T14:00:00Z',
    expiresAt: '2026-06-18T14:00:00Z',
    status: 'Expired',
  },
];

// High-realism mock reports ready for one-click hospital upload demo
export const SAMPLE_REPORT_TEMPLATES = [
  {
    title: 'Complete Blood Count (CBC) with Platelet Indices',
    category: 'lab-report' as const,
    hospitalName: 'National Apex Hospital — DEMO',
    doctorName: 'Dr. Aditi Mehra — General Medicine (Demo)',
    doctorRegistration: 'MCI-DEMO-2015-8839',
    rawText: `NATIONAL APEX HOSPITAL — DEMO CENTRAL PATHOLOGY LABORATORY - REPORT [SIMULATED]
Patient: Ramesh Kumar Sharma | Age: 54 / M | ABHA: DEMO-9148-2139-2918
Date of Examination: 25-AUG-2026 | Ref No: LAB-CBC-DEMO-99214

HEMATOLOGY PARAMETERS:
- Hemoglobin (Hb): 13.8 g/dL [Reference: 13.0 - 17.0 g/dL] -> NORMAL
- Total Leukocyte Count (TLC): 7,600 /cu.mm [Reference: 4,000 - 11,000 /cu.mm] -> NORMAL
- Differential Leukocyte Count (DLC):
  * Neutrophils: 64% (40-75%)
  * Lymphocytes: 28% (20-45%)
  * Monocytes: 5% (2-10%)
  * Eosinophils: 3% (1-6%)
- Platelet Count: 2.15 Lakhs/cu.mm [Reference: 1.50 - 4.50 Lakhs/cu.mm] -> NORMAL
- Packed Cell Volume (PCV): 41.2% [Reference: 40 - 50%] -> NORMAL
- Erythrocyte Sedimentation Rate (ESR): 14 mm/1st hr [Reference: 0 - 15 mm] -> NORMAL

Impression: Normal hematological indices. No evidence of anemia, active bacterial infection, or thrombocytopenia.`,
  },
  {
    title: 'Comprehensive Kidney Function Test (KFT) & Electrolytes',
    category: 'lab-report' as const,
    hospitalName: 'District Civil Hospital — DEMO',
    doctorName: 'Dr. Rajesh Verma — Cardiology (Demo)',
    doctorRegistration: 'RMC-DEMO-2011-3091',
    rawText: `DISTRICT CIVIL HOSPITAL — DEMO - BIOCHEMISTRY DIVISION [SIMULATED]
Patient: Ramesh Kumar Sharma | Age: 54 / M | ABHA: DEMO-9148-2139-2918
Date: 25-AUG-2026 | Sample: Serum

RENAL FUNCTION PANEL:
- Blood Urea: 28 mg/dL [Reference: 15 - 40 mg/dL] -> NORMAL
- Serum Creatinine: 1.05 mg/dL [Reference: 0.7 - 1.3 mg/dL] -> NORMAL
- Serum Uric Acid: 6.2 mg/dL [Reference: 3.5 - 7.2 mg/dL] -> NORMAL
- Serum Sodium (Na+): 140 mEq/L [Reference: 135 - 145 mEq/L] -> NORMAL
- Serum Potassium (K+): 4.3 mEq/L [Reference: 3.5 - 5.0 mEq/L] -> NORMAL
- Serum Chloride (Cl-): 102 mEq/L [Reference: 96 - 106 mEq/L] -> NORMAL
- Blood Urea Nitrogen (BUN): 13.1 mg/dL

Impression: Renal biomarkers within normal physiological limits. Safe to continue ACE/ARB antihypertensive therapy under periodic supervision.`,
  },
  {
    title: 'Digital Chest Radiograph (X-Ray PA View)',
    category: 'imaging-radiology' as const,
    hospitalName: 'National Apex Hospital — DEMO',
    doctorName: 'Dr. Aditi Mehra — General Medicine (Demo)',
    doctorRegistration: 'MCI-DEMO-2015-8839',
    rawText: `NATIONAL APEX HOSPITAL — DEMO DEPARTMENT OF RADIODIAGNOSIS [SIMULATED]
Digital X-Ray Chest PA View | Patient: Ramesh Kumar Sharma | Age: 54 / M | ABHA: DEMO-9148-2139-2918
Date: 25-AUG-2026

FINDINGS:
- Trachea is centrally placed.
- Both lung fields are clear. No focal consolidation, pneumothorax, or pleural effusion seen.
- Cardiothoracic ratio is within normal limits (< 0.50).
- Both costophrenic and cardiophrenic angles are acute and clear.
- Bony cage and soft tissue shadows are unremarkable.
- Mediastinal contours appear normal.

IMPRESSION: Normal Chest Radiograph. No active pulmonary parenchymal lesion.`,
  },
];
