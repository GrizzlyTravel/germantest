import { NextResponse } from "next/server";
import { ExamSection, UserProgress } from "@/types";
import { getUserIdFromRequest, unauthorizedResponse } from "@/lib/server-auth";
import { adminDb } from "@/lib/firebase-admin";
import { QueryDocumentSnapshot } from "firebase-admin/firestore";

type AttemptRecord = {
  id: string;
  section: string;
  score: number;
  maxScore: number;
  createdAt: number;
};

export async function GET(req: Request) {
  try {
    const userId = await getUserIdFromRequest(req);
    if (!userId) return unauthorizedResponse();

    const snap = await adminDb
      .collection("users")
      .doc(userId)
      .collection("attempts")
      .orderBy("createdAt", "desc")
      .get();

    const attempts: AttemptRecord[] = snap.docs.map((doc: QueryDocumentSnapshot) => {
      const data = doc.data() as Omit<AttemptRecord, "id">;
      return { id: doc.id, ...data };
    });

    const sections: ExamSection[] = ["lesen", "hoeren", "schreiben", "sprechen"];
    const sectionScores = {} as UserProgress["sectionScores"];

    for (const s of sections) {
      const sectionAttempts = attempts.filter(
        (attempt) => attempt.section === s
      );
      const scores = sectionAttempts.map(
        (attempt) =>
          attempt.maxScore > 0 ? (attempt.score / attempt.maxScore) * 100 : 0
      );
      sectionScores[s] = {
        avg:
          scores.length > 0
            ? Math.round(scores.reduce((sum: number, val: number) => sum + val, 0) / scores.length)
            : 0,
        count: sectionAttempts.length,
        best: scores.length > 0 ? Math.round(Math.max(...scores)) : 0,
      };
    }

    // Calculate streak
    const dates = [
      ...new Set(
        attempts.map((attempt) =>
          new Date(attempt.createdAt).toISOString().split("T")[0]
        )
      ),
    ]
      .sort()
      .reverse();

    let streakDays = 0;
    const today = new Date().toISOString().split("T")[0];
    const checkDate = new Date(today);

    for (const date of dates) {
      const expected = checkDate.toISOString().split("T")[0];
      if (date === expected) {
        streakDays++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    // Identify weak areas
    const weakAreas = sections
      .filter((s) => sectionScores[s].count > 0 && sectionScores[s].avg < 60)
      .sort(
        (a: ExamSection, b: ExamSection) =>
          sectionScores[a].avg - sectionScores[b].avg
      );

    const allScores = attempts.map(
      (attempt) =>
        attempt.maxScore > 0 ? (attempt.score / attempt.maxScore) * 100 : 0
    );

    const progress: UserProgress = {
      totalAttempts: attempts.length,
      averageScore:
        allScores.length > 0
          ? Math.round(
              allScores.reduce((sum: number, val: number) => sum + val, 0) /
                allScores.length
            )
          : 0,
      sectionScores,
      recentAttempts: attempts
        .slice(0, 10)
        .map((attempt) => ({
          id: attempt.id,
          section: attempt.section as ExamSection,
          score: attempt.score,
          maxScore: attempt.maxScore,
          date: new Date(attempt.createdAt).toISOString(),
        })),
      streakDays,
      weakAreas,
    };

    return NextResponse.json(progress);
  } catch (error) {
    console.error("Progress error:", error);
    return NextResponse.json(
      { error: "Failed to fetch progress" },
      { status: 500 }
    );
  }
}
