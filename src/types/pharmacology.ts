export type SeverityLevel = "Nghiêm trọng" | "Trung bình" | "Nhẹ";

export type HighestSeverity = SeverityLevel | "Không phát hiện";

export type InteractionCategory = "Dược động học" | "Dược lực học" | "Phối hợp";

export interface PatientContext {
  elderly: boolean;
  renalImpairment: boolean;
  hepaticImpairment: boolean;
}

export interface IdentifiedDrug {
  inputName: string;
  activeIngredient: string;
  drugClass: string;
}

export interface DrugInteraction {
  id: string;
  drugA: string;
  drugB: string;
  severity: SeverityLevel;
  interactionType: InteractionCategory;
  keyMechanismTarget: string;
  mechanism: string;
  clinicalConsequence: string;
  management: string;
}

export interface InteractionAnalysisSummary {
  totalDrugs: number;
  totalInteractions: number;
  severeCount: number;
  moderateCount: number;
  mildCount: number;
  highestSeverity: HighestSeverity;
  clinicalOverview: string;
}

export interface AnalysisResponse {
  identifiedDrugs: IdentifiedDrug[];
  summary: InteractionAnalysisSummary;
  interactions: DrugInteraction[];
  studentPearl: string;
  disclaimer: string;
}

export interface ClinicalCaseSample {
  id: string;
  title: string;
  specialty: string;
  patientSummary: string;
  drugsText: string;
  context: PatientContext;
  learningFocus: string;
}
