import { NextResponse } from "next/server";
import {
  generateLesenQuestions,
  generateHoerenQuestions,
  generateSchreibenQuestions,
  generateSprechenQuestions,
} from "@/lib/ai";
import { EXAM_SECTIONS } from "@/lib/exam-config";
import { ExamSection } from "@/types";
import { getUserIdFromRequest, unauthorizedResponse } from "@/lib/server-auth";

export async function POST(req: Request) {
  try {
    const userId = await getUserIdFromRequest(req);
    if (!userId) return unauthorizedResponse();

    const { section } = (await req.json()) as { section: ExamSection };

    if (!section || (section !== "full" && !EXAM_SECTIONS[section])) {
      return NextResponse.json({ error: "Invalid section" }, { status: 400 });
    }

    if (section === "full") {
      const [lesen, hoeren, schreiben, sprechen] = await Promise.all([
        generateLesenQuestions(),
        generateHoerenQuestions(),
        generateSchreibenQuestions(),
        generateSprechenQuestions(),
      ]);

      return NextResponse.json({
        section: "full",
        sections: { lesen, hoeren, schreiben, sprechen },
        totalPoints: 60,
        timeLimit: 80 * 60,
      });
    }

    let data;
    const config = EXAM_SECTIONS[section];

    switch (section) {
      case "lesen":
        data = await generateLesenQuestions();
        break;
      case "hoeren":
        data = await generateHoerenQuestions();
        break;
      case "schreiben":
        data = await generateSchreibenQuestions();
        break;
      case "sprechen":
        data = await generateSprechenQuestions();
        break;
    }

    return NextResponse.json({
      section,
      ...data,
      totalPoints: config.totalPoints,
      timeLimit: config.timeLimit,
    });
  } catch (error) {
    console.error("Generate error:", error);
    return NextResponse.json(
      { error: "Failed to generate questions" },
      { status: 500 }
    );
  }
}
