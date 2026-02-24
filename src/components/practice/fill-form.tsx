"use client";

import { useState } from "react";
import { FillFormQuestion, ScoringResult } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface FillFormProps {
  question: FillFormQuestion;
  onAnswer: (questionId: string, answer: string[]) => void;
  result?: ScoringResult;
  disabled?: boolean;
}

export function FillForm({
  question,
  onAnswer,
  result,
  disabled,
}: FillFormProps) {
  const [values, setValues] = useState<string[]>(
    question.fields.map(() => "")
  );

  function handleChange(index: number, value: string) {
    if (disabled) return;
    const updated = [...values];
    updated[index] = value;
    setValues(updated);
    onAnswer(question.id, updated);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Formular ausfüllen</CardTitle>
        <p className="text-sm text-muted-foreground">{question.scenario}</p>
      </CardHeader>
      <CardContent>
        <div className="space-y-4 max-w-md">
          {question.fields.map((field, index) => {
            const userVal = values[index]?.trim().toLowerCase();
            const correctVal = field.correctAnswer.trim().toLowerCase();
            const isCorrect = result && userVal === correctVal;
            const isWrong = result && userVal !== correctVal;

            return (
              <div key={index} className="space-y-1">
                <Label
                  className={
                    isCorrect ? "text-green-600" : isWrong ? "text-red-600" : ""
                  }
                >
                  {field.label}
                </Label>
                <Input
                  value={values[index]}
                  onChange={(e) => handleChange(index, e.target.value)}
                  disabled={disabled}
                  className={
                    isCorrect
                      ? "border-green-500"
                      : isWrong
                      ? "border-red-500"
                      : ""
                  }
                />
                {isWrong && (
                  <p className="text-xs text-red-600">
                    Correct: {field.correctAnswer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
        {result?.feedback && (
          <p className="text-sm text-muted-foreground mt-4">{result.feedback}</p>
        )}
      </CardContent>
    </Card>
  );
}
