import { NextResponse } from "next/server";
import { scoreQuestion, calculateTotalScore } from "@/lib/scoring";
import { evaluateWriting, evaluateSpeaking } from "@/lib/ai";
import { Question, UserAnswer, ScoringResult } from "@/types";
import { getUserIdFromRequest, unauthorizedResponse } from "@/lib/server-auth";
import { adminDb } from "@/lib/firebase-admin";

export async function POST(req: Request) {
  try {
    const userId = await getUserIdFromRequest(req);
    if (!userId) return unauthorizedResponse();

    const { section, questions, answers, duration } = await req.json() as {
      section: string;
      questions: Question[];
      answers: UserAnswer[];
      duration: number;
    };

    const results: ScoringResult[] = [];

    for (const question of questions) {
      const userAnswer = answers.find((a) => a.questionId === question.id);
      if (!userAnswer) {
        results.push({ questionId: question.id, score: 0, maxScore: 1 });
        continue;
      }

      if (question.type === "writing") {
        const evaluation = await evaluateWriting(
          question.scenario,
          userAnswer.answer as string,
          question.requirements
        );
        results.push({
          questionId: question.id,
          score: evaluation.score,
          maxScore: evaluation.maxScore,
          feedback: evaluation.feedback,
        });
      } else if (question.type === "speaking") {
        const evaluation = await evaluateSpeaking(
          question.instruction,
          question.prompts,
          userAnswer.answer as string
        );
        results.push({
          questionId: question.id,
          score: evaluation.score,
          maxScore: evaluation.maxScore,
          feedback: evaluation.feedback,
        });
      } else {
        results.push(scoreQuestion(question, userAnswer));
      }
    }

    const { totalScore, maxScore, percentage } = calculateTotalScore(results);
    const passed = percentage >= 60;

    await adminDb.collection("users").doc(userId).collection("attempts").add({
      section,
      score: totalScore,
      maxScore,
      answers: { questions, answers, results },
      duration: duration || 0,
      createdAt: Date.now(),
    });

    return NextResponse.json({
      results,
      totalScore,
      maxScore,
      percentage,
      passed,
    });
  } catch (error) {
    console.error("Submit error:", error);
    return NextResponse.json(
      { error: "Failed to submit answers" },
      { status: 500 }
    );
  }
}
