"use client";

import { useState } from "react";
import { MatchingQuestion, ScoringResult } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface MatchingProps {
  question: MatchingQuestion;
  onAnswer: (questionId: string, answer: Record<string, string>) => void;
  result?: ScoringResult;
  disabled?: boolean;
}

export function Matching({
  question,
  onAnswer,
  result,
  disabled,
}: MatchingProps) {
  const [matches, setMatches] = useState<Record<string, string>>({});

  function handleMatch(itemId: string, targetId: string) {
    if (disabled) return;
    const updated = { ...matches, [itemId]: targetId };
    setMatches(updated);
    onAnswer(question.id, updated);
  }

  const correctMatches = result?.correctAnswer as Record<string, string> | undefined;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{question.instruction}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4">
          {question.items.map((item) => {
            const isCorrect = correctMatches && matches[item.id] === correctMatches[item.id];
            const isWrong = correctMatches && matches[item.id] && matches[item.id] !== correctMatches[item.id];

            return (
              <div
                key={item.id}
                className={`flex items-start gap-4 p-3 rounded border ${
                  isCorrect ? "border-green-500 bg-green-50" : isWrong ? "border-red-500 bg-red-50" : ""
                }`}
              >
                <div className="flex-1">
                  <span className="font-bold">{item.id}.</span> {item.text}
                </div>
                <div className="w-24 shrink-0">
                  <Select
                    value={matches[item.id] || ""}
                    onValueChange={(value) => handleMatch(item.id, value)}
                    disabled={disabled}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="?" />
                    </SelectTrigger>
                    <SelectContent>
                      {question.targets.map((target) => (
                        <SelectItem key={target.id} value={target.id}>
                          {target.id}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {isWrong && correctMatches && (
                    <p className="text-xs text-red-600 mt-1">
                      Correct: {correctMatches[item.id]}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="border-t pt-4">
          <p className="text-sm font-medium mb-2">Notices / Signs:</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {question.targets.map((target) => (
              <div key={target.id} className="p-2 bg-muted rounded text-sm">
                <span className="font-bold">{target.id}.</span> {target.text}
              </div>
            ))}
          </div>
        </div>

        {result?.feedback && (
          <p className="text-sm text-muted-foreground">{result.feedback}</p>
        )}
      </CardContent>
    </Card>
  );
}
