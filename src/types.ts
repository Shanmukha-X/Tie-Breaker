export interface ProConItem {
  id: string;
  text: string;
  category: 'Financial' | 'Career' | 'Lifestyle' | 'Risk' | 'Growth' | 'Time' | 'Personal' | 'Other';
  impact: number; // 1 (Minor) to 5 (Major)
  sentiment?: 'Strongly Positive' | 'Positive' | 'Mild Positive' | 'Minor Concern' | 'Moderate Drawback' | 'Severe Concern';
}

export interface SWOTAnalysis {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

export interface Option {
  id: string;
  title: string;
  description: string;
  color: string;
  pros: ProConItem[];
  cons: ProConItem[];
  swot: SWOTAnalysis;
  scores: Record<string, number>; // criterionId -> score (1-10)
}

export interface Criterion {
  id: string;
  name: string;
  weight: number; // 1 (Low) to 10 (Critical)
  description?: string;
}

export interface ComparisonRow {
  feature: string;
  category?: string;
  values: Record<string, string>; // optionId -> display string/rating
}

export interface AIVerdict {
  winnerOptionId: string;
  confidenceScore: number; // 0 - 100
  summary: string;
  keyDrivers: string[];
  tippingPoints: string[];
  blindSpots: string[];
}

export interface Decision {
  id: string;
  title: string;
  context?: string;
  options: Option[];
  criteria: Criterion[];
  comparisonMatrix: ComparisonRow[];
  aiVerdict?: AIVerdict;
  createdAt: string;
  updatedAt: string;
}

export interface SamplePreset {
  title: string;
  category: string;
  context: string;
  options: string[];
}
