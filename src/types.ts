export type UserRole = 'patient' | 'student' | 'clinician';

export type DashboardTab = 
  | 'assistant' 
  | 'health-info' 
  | 'medications' 
  | 'appointments' 
  | 'documents' 
  | 'study-center';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  userRole?: UserRole;
  redFlagsDetected?: string[];
  suggestedQuestions?: string[];
  isError?: boolean;
}

export interface Medication {
  id: string;
  name: string;
  genericName?: string;
  dosage: string;
  frequency: string; // e.g. "Once daily", "Twice daily with meals"
  timeOfDay: ('Morning' | 'Noon' | 'Evening' | 'Bedtime')[];
  purpose: string;
  prescribingDoctor?: string;
  refillDate?: string;
  specialInstructions?: string;
  active: boolean;
  takenToday?: boolean;
}

export interface Appointment {
  id: string;
  doctorName: string;
  specialty: string;
  clinicOrHospital: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  reasonForVisit: string;
  status: 'upcoming' | 'completed' | 'cancelled';
  preparedQuestions: string[];
  visitNotes?: string;
  followUpActions?: string[];
}

export interface LabValue {
  testName: string;
  value: string;
  unit: string;
  referenceRange: string;
  status: 'NORMAL' | 'LOW' | 'HIGH' | 'CRITICAL' | 'INCONCLUSIVE';
  interpretation: string;
}

export interface MedicalDocumentAnalysis {
  id: string;
  title: string;
  documentType: string;
  date: string;
  summary: string;
  keyFindings: string[];
  labValues: LabValue[];
  medicalTerms: { term: string; definition: string }[];
  questionsForDoctor: string[];
  redFlagsUrgentNotes: string[];
  disclaimer: string;
}

export interface SymptomEvaluationResult {
  triageLevel: 'EMERGENCY' | 'URGENT_CARE' | 'ROUTINE_DOCTOR' | 'SELF_CARE_MONITOR';
  triageReasoning: string;
  redFlagsToWatchFor: string[];
  potentialCauses: {
    condition: string;
    likelihood: string;
    description: string;
    typicalFeatures?: string[];
  }[];
  safeSelfCareMeasures: string[];
  questionsForDoctor: string[];
  whenToSeekImmediateCare: string;
}

export interface MedicationSafetyCheckResult {
  overallSafetyScore: 'SAFE' | 'CAUTION' | 'WARNING' | 'HIGH_ALERT';
  summary: string;
  interactions: {
    drugsInvolved: string[];
    severity: string;
    description: string;
    actionableAdvice: string;
  }[];
  foodAndBeverageInteractions: {
    medication: string;
    avoidOrLimit: string;
    reason: string;
  }[];
  timingAndAdministrationTips: string[];
  questionsForPharmacistOrDoctor: string[];
}

export interface QuizQuestion {
  id: string;
  vignette?: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  highYieldPearl: string;
}

export interface ClinicalCase {
  title: string;
  specialty: string;
  chiefComplaint: string;
  patientDemographics: string;
  hpi: string;
  pmhAndMeds: string;
  physicalExam: string;
  diagnostics: string;
  clinicalDilemma: {
    question: string;
    options: string[];
    correctIndex: number;
    rationale: string;
  };
  finalDiagnosis: string;
  managementSummary: string;
  keyLearningPoints: string[];
}

export interface MedicalDictionaryItem {
  id: string;
  term: string;
  category: 'Cardiology' | 'Neurology' | 'Endocrinology' | 'Respiratory' | 'Gastroenterology' | 'Pharmacology' | 'Laboratory' | 'General';
  simpleDefinition: string;
  clinicalDetail: string;
  commonExamplesOrRelated?: string[];
  pronunciationGuide?: string;
}

export interface AnatomySystem {
  id: string;
  name: string;
  subtitle: string;
  iconName: string;
  color: string;
  primaryOrgans: string[];
  keyFunctions: string[];
  commonConditions: string[];
  healthyHabits: string[];
  description: string;
}
