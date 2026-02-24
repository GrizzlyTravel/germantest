"use client";

import { useState } from "react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ExamTimer, useElapsedTime } from "@/components/exam-timer";
import { MultipleChoice } from "@/components/practice/multiple-choice";
import { TrueFalse } from "@/components/practice/true-false";
import { Matching } from "@/components/practice/matching";
import { FillForm } from "@/components/practice/fill-form";
import { WritingPromptComponent } from "@/components/practice/writing-prompt";
import { SpeechRecorder } from "@/components/practice/speech-recorder";
import { SpeechPlayer } from "@/components/practice/speech-player";
import { Question, UserAnswer, SpeakingPrompt } from "@/types";
import { useAuth } from "@/components/auth-provider";
import { authedFetch } from "@/lib/authed-fetch";

type ExamStage = "intro" | "loading" | "lesen" | "hoeren" | "schreiben" | "sprechen" | "submitting" | "results";

interface SectionData {
  parts: { title: string; titleDe: string; description: string; questions: Question[] }[];
}

export default function ExamPage() {
  const { status } = useAuth();
  const router = useRouter();
  const [stage, setStage] = useState<ExamStage>("intro");
  const [sections, setSections] = useState<Record<string, SectionData>>({});
  const [answers, setAnswers] = useState<UserAnswer[]>([]);
  const [score, setScore] = useState({ total: 0, max: 0, percentage: 0, passed: false });
  const elapsed = useElapsedTime(
    stage === "lesen" || stage === "hoeren" || stage === "schreiben" || stage === "sprechen"
  );

  const sectionTimeLimits: Record<string, number> = {
    lesen: 25 * 60,
    hoeren: 20 * 60,
    schreiben: 20 * 60,
    sprechen: 15 * 60,
  };

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  if (status !== "authenticated") return null;

  async function startExam() {
    setStage("loading");
    try {
      const res = await authedFetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section: "full" }),
      });
      const data = await res.json();
      if (data.sections) {
        setSections(data.sections);
        setAnswers([]);
        setStage("lesen");
      } else {
        alert("Failed to generate exam. Please try again.");
        setStage("intro");
      }
    } catch {
      alert("Error generating exam. Please try again.");
      setStage("intro");
    }
  }

  function handleAnswer(questionId: string, answer: unknown) {
    setAnswers((prev) => {
      const existing = prev.findIndex((a) => a.questionId === questionId);
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = { questionId, answer };
        return updated;
      }
      return [...prev, { questionId, answer }];
    });
  }

  function nextSection() {
    const order: ExamStage[] = ["lesen", "hoeren", "schreiben", "sprechen"];
    const currentIdx = order.indexOf(stage);
    if (currentIdx < order.length - 1) {
      setStage(order[currentIdx + 1]);
    } else {
      submitExam();
    }
  }

  const handleTimeUp = () => {
    nextSection();
  };

  async function submitExam() {
    setStage("submitting");
    const allQuestions = Object.values(sections).flatMap((s) =>
      s.parts.flatMap((p) => p.questions)
    );
    try {
      const res = await authedFetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "full",
          questions: allQuestions,
          answers,
          duration: elapsed,
        }),
      });
      const data = await res.json();
      setScore({
        total: data.totalScore,
        max: data.maxScore,
        percentage: data.percentage,
        passed: data.passed,
      });
      setStage("results");
    } catch {
      alert("Error submitting exam. Please try again.");
      setStage("sprechen");
    }
  }

  if (stage === "intro") {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Full Mock Exam</h1>
        <Card>
          <CardHeader>
            <CardTitle>Start Deutsch 1 - Complete Exam Simulation</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p>
              Take a full mock exam covering all 4 sections, just like the real
              Goethe Institute A1 exam.
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="p-3 bg-muted rounded">
                <p className="font-medium">Lesen (Reading)</p>
                <p className="text-sm text-muted-foreground">25 min | 15 points</p>
              </div>
              <div className="p-3 bg-muted rounded">
                <p className="font-medium">Hören (Listening)</p>
                <p className="text-sm text-muted-foreground">20 min | 15 points</p>
              </div>
              <div className="p-3 bg-muted rounded">
                <p className="font-medium">Schreiben (Writing)</p>
                <p className="text-sm text-muted-foreground">20 min | 15 points</p>
              </div>
              <div className="p-3 bg-muted rounded">
                <p className="font-medium">Sprechen (Speaking)</p>
                <p className="text-sm text-muted-foreground">15 min | 15 points</p>
              </div>
            </div>
            <Separator />
            <p className="text-sm">
              <strong>Total:</strong> 80 minutes | 60 points | Pass: 36+ points (60%)
            </p>
            <Button onClick={startExam} size="lg">
              Begin Exam
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (stage === "loading") {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4" />
        <p className="text-lg">Generating full exam...</p>
        <p className="text-sm text-muted-foreground">
          This may take up to 30 seconds as we generate all 4 sections
        </p>
      </div>
    );
  }

  if (stage === "submitting") {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4" />
        <p className="text-lg">Scoring your exam...</p>
        <p className="text-sm text-muted-foreground">
          AI is evaluating your written and spoken responses
        </p>
      </div>
    );
  }

  if (stage === "results") {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Exam Results</h1>
        <Card className={score.passed ? "border-green-500" : "border-red-500"}>
          <CardHeader>
            <CardTitle className="text-center text-2xl">
              {score.passed ? "Bestanden! (Passed!)" : "Nicht bestanden (Not Passed)"}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-5xl font-bold">
              {score.total}/{score.max}
            </p>
            <Badge
              variant={score.passed ? "default" : "destructive"}
              className="text-lg px-6 py-2"
            >
              {score.percentage}%
            </Badge>
            <p className="text-muted-foreground">
              Pass threshold: 60% (36/60 points)
            </p>
            <div className="flex gap-4 justify-center pt-4">
              <Button onClick={startExam} size="lg">
                Retry Exam
              </Button>
              <Button onClick={() => router.push("/dashboard")} variant="outline" size="lg">
                View Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Active exam section
  const currentSection = sections[stage];
  if (!currentSection) return null;

  const sectionLabels: Record<string, string> = {
    lesen: "Lesen (Reading)",
    hoeren: "Hören (Listening)",
    schreiben: "Schreiben (Writing)",
    sprechen: "Sprechen (Speaking)",
  };

  const sectionOrder = ["lesen", "hoeren", "schreiben", "sprechen"];
  const currentIdx = sectionOrder.indexOf(stage);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{sectionLabels[stage]}</h1>
          <p className="text-sm text-muted-foreground">
            Section {currentIdx + 1} of 4
          </p>
        </div>
        <ExamTimer
          timeLimit={sectionTimeLimits[stage]}
          onTimeUp={handleTimeUp}
          running={true}
        />
      </div>

      <div className="flex gap-2">
        {sectionOrder.map((s, i) => (
          <Badge
            key={s}
            variant={s === stage ? "default" : i < currentIdx ? "secondary" : "outline"}
          >
            {sectionLabels[s]}
          </Badge>
        ))}
      </div>

      {currentSection.parts.map((part, partIndex) => (
        <div key={partIndex} className="space-y-4">
          <h2 className="text-xl font-semibold">{part.title}</h2>
          <p className="text-muted-foreground">{part.description}</p>

          {part.questions.map((question, qIndex) => {
            if (question.type === "matching") {
              return (
                <Matching
                  key={question.id}
                  question={question}
                  onAnswer={handleAnswer}
                />
              );
            }
            if (question.type === "true-false") {
              const passage = question.passage;
              return (
                <div key={question.id} className="space-y-2">
                  {stage === "hoeren" && passage && (
                    <SpeechPlayer text={passage} label={`Audio ${qIndex + 1}:`} />
                  )}
                  <TrueFalse
                    question={stage === "hoeren" ? { ...question, passage: undefined } : question}
                    index={qIndex}
                    onAnswer={handleAnswer}
                  />
                </div>
              );
            }
            if (question.type === "multiple-choice") {
              const passage = question.passage;
              return (
                <div key={question.id} className="space-y-2">
                  {stage === "hoeren" && passage && (
                    <SpeechPlayer text={passage} label={`Audio ${qIndex + 1}:`} />
                  )}
                  <MultipleChoice
                    question={stage === "hoeren" ? { ...question, passage: undefined } : question}
                    index={qIndex}
                    onAnswer={handleAnswer}
                  />
                </div>
              );
            }
            if (question.type === "fill-form") {
              return (
                <FillForm
                  key={question.id}
                  question={question}
                  onAnswer={handleAnswer}
                />
              );
            }
            if (question.type === "writing") {
              return (
                <WritingPromptComponent
                  key={question.id}
                  question={question}
                  onAnswer={handleAnswer}
                />
              );
            }
            if (question.type === "speaking") {
              return (
                <SpeechRecorder
                  key={question.id}
                  question={question as SpeakingPrompt}
                  onAnswer={handleAnswer}
                />
              );
            }
            return null;
          })}
        </div>
      ))}

      <div className="flex justify-center py-6">
        <Button onClick={nextSection} size="lg">
          {currentIdx < sectionOrder.length - 1
            ? `Next: ${sectionLabels[sectionOrder[currentIdx + 1]]}`
            : "Finish Exam"}
        </Button>
      </div>
    </div>
  );
}
