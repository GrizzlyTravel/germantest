"use client";

import { useState } from "react";
import { MultipleChoiceQuestion, ScoringResult } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface MultipleChoiceProps {
  question: MultipleChoiceQuestion;
  index: number;
  onAnswer: (questionId: string, answer: number) => void;
  result?: ScoringResult;
  disabled?: boolean;
}

export function MultipleChoice({
  question,
  index,
  onAnswer,
  result,
  disabled,
}: MultipleChoiceProps) {
  const [selected, setSelected] = useState<number | null>(null);

  function handleSelect(optionIndex: number) {
    if (disabled) return;
    setSelected(optionIndex);
    onAnswer(question.id, optionIndex);
  }

  return (
    <Card className={result ? (result.score > 0 ? "border-green-500" : "border-red-500") : ""}>
      <CardHeader>
        <CardTitle className="text-base">
          Frage {index + 1}: {question.question}
        </CardTitle>
        {question.passage && (
          <div className="bg-muted p-3 rounded text-sm mt-2 whitespace-pre-wrap">
            {question.passage}
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-2">
        {question.options.map((option, i) => (
          <Button
            key={i}
            variant={
              result
                ? i === question.correctAnswer
                  ? "default"
                  : i === selected
                  ? "destructive"
                  : "outline"
                : selected === i
                ? "default"
                : "outline"
            }
            className="w-full justify-start text-left h-auto py-3 px-4"
            onClick={() => handleSelect(i)}
            disabled={disabled}
          >
            <span className="font-bold mr-2">{String.fromCharCode(65 + i)}.</span>
            {option}
          </Button>
        ))}
        {result?.feedback && (
          <p className={`text-sm mt-2 ${result.score > 0 ? "text-green-600" : "text-red-600"}`}>
            {result.feedback}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
