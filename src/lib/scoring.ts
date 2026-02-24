import {
  Question,
  UserAnswer,
  ScoringResult,
  MultipleChoiceQuestion,
  TrueFalseQuestion,
  MatchingQuestion,
  FillFormQuestion,
} from "@/types";

export function scoreQuestion(question: Question, answer: UserAnswer): ScoringResult {
  switch (question.type) {
    case "multiple-choice":
      return scoreMultipleChoice(question, answer);
    case "true-false":
      return scoreTrueFalse(question, answer);
    case "matching":
      return scoreMatching(question, answer);
    case "fill-form":
      return scoreFillForm(question, answer);
    default:
      return { questionId: question.id, score: 0, maxScore: 1 };
  }
}

function scoreMultipleChoice(
  question: MultipleChoiceQuestion,
  answer: UserAnswer
): ScoringResult {
  const isCorrect = answer.answer === question.correctAnswer;
  return {
    questionId: question.id,
    score: isCorrect ? 1 : 0,
    maxScore: 1,
    correctAnswer: question.options[question.correctAnswer],
    feedback: isCorrect ? "Correct!" : `The correct answer was: ${question.options[question.correctAnswer]}`,
  };
}

function scoreTrueFalse(
  question: TrueFalseQuestion,
  answer: UserAnswer
): ScoringResult {
  const isCorrect = answer.answer === question.correctAnswer;
  return {
    questionId: question.id,
    score: isCorrect ? 1 : 0,
    maxScore: 1,
    correctAnswer: question.correctAnswer ? "Richtig" : "Falsch",
    feedback: isCorrect ? "Correct!" : `The correct answer was: ${question.correctAnswer ? "Richtig (True)" : "Falsch (False)"}`,
  };
}

function scoreMatching(
  question: MatchingQuestion,
  answer: UserAnswer
): ScoringResult {
  const userMatches = answer.answer as Record<string, string>;
  let correct = 0;
  const total = Object.keys(question.correctMatches).length;

  for (const [itemId, targetId] of Object.entries(question.correctMatches)) {
    if (userMatches?.[itemId] === targetId) {
      correct++;
    }
  }

  return {
    questionId: question.id,
    score: correct,
    maxScore: total,
    correctAnswer: question.correctMatches,
    feedback: `${correct} out of ${total} matches correct.`,
  };
}

function scoreFillForm(
  question: FillFormQuestion,
  answer: UserAnswer
): ScoringResult {
  const userAnswers = answer.answer as string[];
  let correct = 0;

  question.fields.forEach((field, index) => {
    const userVal = (userAnswers?.[index] || "").trim().toLowerCase();
    const correctVal = field.correctAnswer.trim().toLowerCase();
    if (userVal === correctVal) {
      correct++;
    }
  });

  return {
    questionId: question.id,
    score: correct,
    maxScore: question.fields.length,
    feedback: `${correct} out of ${question.fields.length} fields correct.`,
  };
}

export function calculateTotalScore(results: ScoringResult[]): {
  totalScore: number;
  maxScore: number;
  percentage: number;
} {
  const totalScore = results.reduce((sum, r) => sum + r.score, 0);
  const maxScore = results.reduce((sum, r) => sum + r.maxScore, 0);
  return {
    totalScore,
    maxScore,
    percentage: maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0,
  };
}
