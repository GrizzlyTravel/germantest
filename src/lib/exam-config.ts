import { ExamSection } from "@/types";

export const EXAM_SECTIONS: Record<
  Exclude<ExamSection, "full">,
  {
    name: string;
    nameDe: string;
    description: string;
    parts: { title: string; points: number; questionType: string }[];
    timeLimit: number;
    totalPoints: number;
  }
> = {
  lesen: {
    name: "Reading",
    nameDe: "Lesen",
    description: "Read texts and answer comprehension questions",
    parts: [
      { title: "Part 1: Matching", points: 5, questionType: "matching" },
      { title: "Part 2: True/False", points: 5, questionType: "true-false" },
      { title: "Part 3: Multiple Choice", points: 5, questionType: "multiple-choice" },
    ],
    timeLimit: 25 * 60,
    totalPoints: 15,
  },
  hoeren: {
    name: "Listening",
    nameDe: "Hören",
    description: "Listen to audio and answer comprehension questions",
    parts: [
      { title: "Part 1: True/False", points: 5, questionType: "true-false" },
      { title: "Part 2: Multiple Choice", points: 5, questionType: "multiple-choice" },
      { title: "Part 3: True/False", points: 5, questionType: "true-false" },
    ],
    timeLimit: 20 * 60,
    totalPoints: 15,
  },
  schreiben: {
    name: "Writing",
    nameDe: "Schreiben",
    description: "Fill out forms and write short messages",
    parts: [
      { title: "Part 1: Form Fill", points: 5, questionType: "fill-form" },
      { title: "Part 2: Short Message", points: 10, questionType: "writing" },
    ],
    timeLimit: 20 * 60,
    totalPoints: 15,
  },
  sprechen: {
    name: "Speaking",
    nameDe: "Sprechen",
    description: "Introduce yourself, ask questions, and make requests",
    parts: [
      { title: "Part 1: Introduce Yourself", points: 5, questionType: "speaking" },
      { title: "Part 2: Ask and Answer", points: 5, questionType: "speaking" },
      { title: "Part 3: Make Requests", points: 5, questionType: "speaking" },
    ],
    timeLimit: 15 * 60,
    totalPoints: 15,
  },
};

export const PASS_THRESHOLD = 0.6;
export const TOTAL_EXAM_POINTS = 60;
export const PASS_POINTS = Math.ceil(TOTAL_EXAM_POINTS * PASS_THRESHOLD);

export const A1_TOPICS = [
  "personal information",
  "family and friends",
  "food and drink",
  "shopping",
  "housing and living",
  "daily routines",
  "directions and transportation",
  "health and body",
  "weather and seasons",
  "numbers, dates and time",
] as const;
