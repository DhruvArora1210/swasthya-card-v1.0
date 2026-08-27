import { Patient, GovernmentScheme, SchemeEligibilityResult } from '../types';

/**
 * Deterministic Government Scheme Eligibility Engine
 * Strictly rule-based calculation with audit traces. No non-deterministic LLMs used for eligibility decisions.
 */
export function evaluatePatientSchemeEligibility(
  patient: Patient,
  schemes: GovernmentScheme[]
): SchemeEligibilityResult[] {
  return schemes.map((scheme) => {
    const matchedCriteria: string[] = [];
    const unmetCriteria: string[] = [];

    // State restriction check
    if (scheme.applicableStates && scheme.applicableStates.length > 0) {
      if (scheme.applicableStates.includes(patient.address.state)) {
        matchedCriteria.push(`State Residence Match: Resident of ${patient.address.state}`);
      } else {
        unmetCriteria.push(
          `State Specific: Only applicable in [${scheme.applicableStates.join(', ')}]. Patient is registered in ${patient.address.state}.`
        );
      }
    }

    // Evaluate each explicit rule
    for (const rule of scheme.rules) {
      let isRuleSatisfied = false;

      switch (rule.field) {
        case 'age': {
          if (rule.operator === 'gte') isRuleSatisfied = patient.age >= rule.value;
          if (rule.operator === 'lte') isRuleSatisfied = patient.age <= rule.value;
          if (rule.operator === 'eq') isRuleSatisfied = patient.age === rule.value;

          if (isRuleSatisfied) {
            matchedCriteria.push(`Age Criterion: Age is ${patient.age} years (Required: ${rule.operator} ${rule.value} years)`);
          } else {
            unmetCriteria.push(`Age Criterion: Age is ${patient.age} years (Scheme requires: ${rule.operator} ${rule.value} years)`);
          }
          break;
        }

        case 'annualHouseholdIncome': {
          if (rule.operator === 'lte') isRuleSatisfied = patient.householdIncomeAnnual <= rule.value;
          if (rule.operator === 'gte') isRuleSatisfied = patient.householdIncomeAnnual >= rule.value;

          if (isRuleSatisfied) {
            matchedCriteria.push(
              `Income Criterion: Annual household income ₹${patient.householdIncomeAnnual.toLocaleString('en-IN')} (Threshold: ≤ ₹${rule.value.toLocaleString('en-IN')})`
            );
          } else {
            unmetCriteria.push(
              `Income Criterion: Annual income ₹${patient.householdIncomeAnnual.toLocaleString('en-IN')} exceeds threshold of ₹${rule.value.toLocaleString('en-IN')}`
            );
          }
          break;
        }

        case 'rationCardType': {
          if (rule.operator === 'in') {
            isRuleSatisfied = Array.isArray(rule.value) && rule.value.includes(patient.rationCardType);
          } else if (rule.operator === 'eq') {
            isRuleSatisfied = patient.rationCardType === rule.value;
          }

          if (isRuleSatisfied) {
            matchedCriteria.push(`Ration Card Status: Verified '${patient.rationCardType}' priority category`);
          } else {
            unmetCriteria.push(
              `Ration Card Status: Has '${patient.rationCardType}' card (Scheme requires one of: ${Array.isArray(rule.value) ? rule.value.join(', ') : rule.value})`
            );
          }
          break;
        }

        case 'gender': {
          if (rule.operator === 'eq') isRuleSatisfied = patient.gender.toLowerCase() === String(rule.value).toLowerCase();

          if (isRuleSatisfied) {
            matchedCriteria.push(`Gender Criterion: Beneficiary is ${patient.gender}`);
          } else {
            unmetCriteria.push(`Gender Criterion: Scheme designed for ${rule.value} beneficiaries (Patient profile is ${patient.gender})`);
          }
          break;
        }

        case 'disabilityStatus': {
          if (rule.operator === 'eq') isRuleSatisfied = patient.disabilityStatus === rule.value;

          if (isRuleSatisfied) {
            matchedCriteria.push(`PwD / Disability Status: ${patient.disabilityStatus ? `Registered Person with Disability (${patient.disabilityPercentage || 40}%)` : 'Non-disabled'}`);
          } else {
            unmetCriteria.push('Disability Criterion: Requires certified Person with Disability (PwD) documentation.');
          }
          break;
        }

        default:
          break;
      }
    }

    const isEligible = unmetCriteria.length === 0;

    let recommendationAction = '';
    if (isEligible) {
      recommendationAction = `Proceed with ABHA-linked e-KYC and present required documents (${scheme.requiredDocuments.slice(0, 2).join(', ')}) at any Empanelled Hospital Helpdesk (Ayushman Mitra) or CSC Center.`;
    } else {
      recommendationAction = `Review unmet criteria (${unmetCriteria[0] || 'Requirements not matched'}) or verify if updated income/disability certificates apply.`;
    }

    return {
      scheme,
      isEligible,
      matchedCriteria,
      unmetCriteria,
      recommendationAction,
      confidence: isEligible ? 'High (Deterministic Rule Match)' : 'Requires Additional Document Verification',
    };
  });
}
