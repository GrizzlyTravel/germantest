"use client";

import { useState } from "react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ExamTimer, useElapsedTime } from "@/components/exam-timer";
import { MultipleChoice } from "@/components/practice/multiple-choice";
import { TrueFalse } from "@/components/practice/true-false";
import { Matching } from "@/components/practice/matching";
import { Question, UserAnswer, ScoringResult } from "@/types";
import { useAuth } from "@/components/auth-provider";
import { authedFetch } from "@/lib/authed-fetch";

type ExamState = "idle" | "loading" | "practicing" | "submitting" | "results";

export default function LesenPage() {
  const { status } = useAuth();
  const router = useRouter();
  const [state, setState] = useState<ExamState>("idle");
  const [parts, setParts] = useState<{ title: string; titleDe: string; description: string; questions: Question[] }[]>([]);
  const [answers, setAnswers] = useState<UserAnswer[]>([]);
  const [results, setResults] = useState<ScoringResult[]>([]);
  const [score, setScore] = useState({ total: 0, max: 0, percentage: 0, passed: false });
  const elapsed = useElapsedTime(state === "practicing");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  if (status !== "authenticated") return null;

  async function startPractice() {
    setState("loading");
    try {
      const res = await authedFetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section: "lesen" }),
      });
      const data = await res.json();
      if (data.parts) {
        setParts(data.parts);
        setAnswers([]);
        setResults([]);
        setState("practicing");
      } else {
        alert("Failed to generate questions. Please try again.");
        setState("idle");
      }
    } catch {
      alert("Error generating questions. Please try again.");
      setState("idle");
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

  const handleTimeUp = () => {
    submitAnswers();
  };

  async function submitAnswers() {
    setState("submitting");
    const allQuestions = parts.flatMap((p) => p.questions);
    try {
      const res = await authedFetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "lesen",
          questions: allQuestions,
          answers,
          duration: elapsed,
        }),
      });
      const data = await res.json();
      setResults(data.results || []);
      setScore({
        total: data.totalScore,
        max: data.maxScore,
        percentage: data.percentage,
        passed: data.passed,
      });
      setState("results");
    } catch {
      alert("Error submitting answers. Please try again.");
      setState("practicing");
    }
  }

  if (state === "idle") {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Lesen (Reading)</h1>
        <Card>
          <CardHeader>
            <CardTitle>Reading Practice</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p>This section tests your reading comprehension at A1 level.</p>
            <ul className="text-sm space-y-1 text-muted-foreground">
              <li>Teil 1: Match people to notices (5 points)</li>
              <li>Teil 2: Read a text, decide true/false (5 points)</li>
              <li>Teil 3: Read short notices, multiple choice (5 points)</li>
            </ul>
            <p className="text-sm">Time limit: 25 minutes | Total: 15 points</p>
            <Button onClick={startPractice} size="lg">
              Generate Questions
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (state === "loading") {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4" />
        <p className="text-lg">Generating reading questions...</p>
        <p className="text-sm text-muted-foreground">This may take a few seconds</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Lesen (Reading)</h1>
        <div className="flex items-center gap-4">
          {state === "practicing" && (
            <ExamTimer timeLimit={25 * 60} onTimeUp={handleTimeUp} running={true} />
          )}
          {state === "results" && (
            <Badge
              variant={score.passed ? "default" : "destructive"}
              className="text-lg px-4 py-1"
            >
              {score.total}/{score.max} ({score.percentage}%)
              {score.passed ? " PASSED" : " FAILED"}
            </Badge>
          )}
        </div>
      </div>

      {parts.map((part, partIndex) => (
        <div key={partIndex} className="space-y-4">
          <h2 className="text-xl font-semibold">{part.title}</h2>
          <p className="text-muted-foreground">{part.description}</p>

          {part.questions.map((question, qIndex) => {
            const result = results.find((r) => r.questionId === question.id);

            if (question.type === "matching") {
              return (
                <Matching
                  key={question.id}
                  question={question}
                  onAnswer={handleAnswer}
                  result={result}
                  disabled={state === "results" || state === "submitting"}
                />
              );
            }
            if (question.type === "true-false") {
              return (
                <TrueFalse
                  key={question.id}
                  question={question}
                  index={qIndex}
                  onAnswer={handleAnswer}
                  result={result}
                  disabled={state === "results" || state === "submitting"}
                />
              );
            }
            if (question.type === "multiple-choice") {
              return (
                <MultipleChoice
                  key={question.id}
                  question={question}
                  index={qIndex}
                  onAnswer={handleAnswer}
                  result={result}
                  disabled={state === "results" || state === "submitting"}
                />
              );
            }
            return null;
          })}
        </div>
      ))}

      <div className="flex gap-4 justify-center py-6">
        {state === "practicing" && (
          <Button onClick={submitAnswers} size="lg">
            Submit Answers
          </Button>
        )}
        {state === "submitting" && (
          <Button disabled size="lg">
            Scoring...
          </Button>
        )}
        {state === "results" && (
          <>
            <Button onClick={startPractice} size="lg">
              Try Again
            </Button>
            <Button onClick={() => router.push("/practice")} variant="outline" size="lg">
              Back to Sections
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
