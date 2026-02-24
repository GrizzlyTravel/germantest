"use client";

import { useState } from "react";
import { TrueFalseQuestion, ScoringResult } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface TrueFalseProps {
  question: TrueFalseQuestion;
  index: number;
  onAnswer: (questionId: string, answer: boolean) => void;
  result?: ScoringResult;
  disabled?: boolean;
}

export function TrueFalse({
  question,
  index,
  onAnswer,
  result,
  disabled,
}: TrueFalseProps) {
  const [selected, setSelected] = useState<boolean | null>(null);

  function handleSelect(value: boolean) {
    if (disabled) return;
    setSelected(value);
    onAnswer(question.id, value);
  }

  return (
    <Card className={result ? (result.score > 0 ? "border-green-500" : "border-red-500") : ""}>
      <CardHeader>
        <CardTitle className="text-base">
          Frage {index + 1}
        </CardTitle>
        {question.passage && (
          <div className="bg-muted p-3 rounded text-sm mt-2 whitespace-pre-wrap">
            {question.passage}
          </div>
        )}
      </CardHeader>
      <CardContent>
        <p className="mb-3 font-medium">{question.statement}</p>
        <div className="flex gap-3">
          <Button
            variant={
              result
                ? question.correctAnswer === true
                  ? "default"
                  : selected === true
                  ? "destructive"
                  : "outline"
                : selected === true
                ? "default"
                : "outline"
            }
            className="flex-1"
            onClick={() => handleSelect(true)}
            disabled={disabled}
          >
            Richtig (True)
          </Button>
          <Button
            variant={
              result
                ? question.correctAnswer === false
                  ? "default"
                  : selected === false
                  ? "destructive"
                  : "outline"
                : selected === false
                ? "default"
                : "outline"
            }
            className="flex-1"
            onClick={() => handleSelect(false)}
            disabled={disabled}
          >
            Falsch (False)
          </Button>
        </div>
        {result?.feedback && (
          <p className={`text-sm mt-2 ${result.score > 0 ? "text-green-600" : "text-red-600"}`}>
            {result.feedback}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
