"use client";

import { useState } from "react";
import { WritingPrompt as WritingPromptType, ScoringResult } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

interface WritingPromptProps {
  question: WritingPromptType;
  onAnswer: (questionId: string, answer: string) => void;
  result?: ScoringResult;
  disabled?: boolean;
}

export function WritingPromptComponent({
  question,
  onAnswer,
  result,
  disabled,
}: WritingPromptProps) {
  const [text, setText] = useState("");

  function handleChange(value: string) {
    if (disabled) return;
    setText(value);
    onAnswer(question.id, value);
  }

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Kurze Mitteilung schreiben</CardTitle>
        <p className="text-sm">{question.scenario}</p>
        <div className="space-y-1 mt-2">
          <p className="text-sm font-medium">You must include:</p>
          <ul className="text-sm text-muted-foreground list-disc list-inside">
            {question.requirements.map((req, i) => (
              <li key={i}>{req}</li>
            ))}
          </ul>
        </div>
      </CardHeader>
      <CardContent>
        <Textarea
          value={text}
          onChange={(e) => handleChange(e.target.value)}
          placeholder="Write your message here in German..."
          rows={6}
          disabled={disabled}
          className="mb-2"
        />
        <div className="flex items-center justify-between">
          <Badge variant={wordCount >= question.minWords ? "default" : "secondary"}>
            {wordCount} words (min: {question.minWords})
          </Badge>
          {result && (
            <Badge variant={result.score >= question.maxPoints * 0.6 ? "default" : "destructive"}>
              {result.score}/{result.maxScore} points
            </Badge>
          )}
        </div>
        {result?.feedback && (
          <div className="mt-3 p-3 bg-muted rounded text-sm">
            <p className="font-medium mb-1">Feedback:</p>
            <p>{result.feedback}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
