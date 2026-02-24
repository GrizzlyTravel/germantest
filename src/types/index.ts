export type ExamSection = "lesen" | "hoeren" | "schreiben" | "sprechen" | "full";

export interface MultipleChoiceQuestion {
  type: "multiple-choice";
  id: string;
  question: string;
  passage?: string;
  options: string[];
  correctAnswer: number;
}

export interface TrueFalseQuestion {
  type: "true-false";
  id: string;
  statement: string;
  passage?: string;
  correctAnswer: boolean;
}

export interface MatchingQuestion {
  type: "matching";
  id: string;
  instruction: string;
  items: { id: string; text: string }[];
  targets: { id: string; text: string }[];
  correctMatches: Record<string, string>;
}

export interface FillFormQuestion {
  type: "fill-form";
  id: string;
  scenario: string;
  fields: { label: string; correctAnswer: string }[];
}

export interface WritingPrompt {
  type: "writing";
  id: string;
  scenario: string;
  requirements: string[];
  minWords: number;
  maxPoints: number;
}

export interface SpeakingPrompt {
  type: "speaking";
  id: string;
  part: number;
  instruction: string;
  prompts: string[];
  maxPoints: number;
}

export type Question =
  | MultipleChoiceQuestion
  | TrueFalseQuestion
  | MatchingQuestion
  | FillFormQuestion
  | WritingPrompt
  | SpeakingPrompt;

export interface ExamPart {
  title: string;
  titleDe: string;
  description: string;
  questions: Question[];
}

export interface GeneratedExam {
  section: ExamSection;
  parts: ExamPart[];
  totalPoints: number;
  timeLimit: number;
}

export interface UserAnswer {
  questionId: string;
  answer: unknown;
}

export interface ScoringResult {
  questionId: string;
  score: number;
  maxScore: number;
  feedback?: string;
  correctAnswer?: unknown;
}

export interface ExamResult {
  section: ExamSection;
  scores: ScoringResult[];
  totalScore: number;
  maxScore: number;
  passed: boolean;
  duration: number;
}

export interface UserProgress {
  totalAttempts: number;
  averageScore: number;
  sectionScores: Record<ExamSection, { avg: number; count: number; best: number }>;
  recentAttempts: {
    id: string;
    section: ExamSection;
    score: number;
    maxScore: number;
    date: string;
  }[];
  streakDays: number;
  weakAreas: ExamSection[];
}

export interface ListeningContent {
  transcript: string;
  title: string;
  description: string;
}
