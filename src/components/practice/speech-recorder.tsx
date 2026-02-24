"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SpeakingPrompt, ScoringResult } from "@/types";

interface SpeechRecorderProps {
  question: SpeakingPrompt;
  onAnswer: (questionId: string, answer: string) => void;
  result?: ScoringResult;
  disabled?: boolean;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SpeechRecognitionType = any;

export function SpeechRecorder({
  question,
  onAnswer,
  result,
  disabled,
}: SpeechRecorderProps) {
  const hasSpeechRecognition = (() => {
    if (typeof window === "undefined") return false;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const win = window as any;
    return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
  })();
  const [text, setText] = useState("");
  const [recording, setRecording] = useState(false);
  const [supported] = useState(hasSpeechRecognition);
  const recognitionRef = useRef<SpeechRecognitionType>(null);

  useEffect(() => {
    if (!supported) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const win = window as any;
    const SpeechRecognitionCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (SpeechRecognitionCtor) {
      const recognition = new SpeechRecognitionCtor();
      recognition.lang = "de-DE";
      recognition.continuous = true;
      recognition.interimResults = true;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onresult = (event: any) => {
        let transcript = "";
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setText(transcript);
        onAnswer(question.id, transcript);
      };

      recognition.onerror = () => {
        setRecording(false);
      };

      recognition.onend = () => {
        setRecording(false);
      };

      recognitionRef.current = recognition;
    }
  }, [question.id, onAnswer, supported]);

  function toggleRecording() {
    if (!recognitionRef.current) return;
    if (recording) {
      recognitionRef.current.stop();
      setRecording(false);
    } else {
      setText("");
      recognitionRef.current.start();
      setRecording(true);
    }
  }

  function handleTextChange(value: string) {
    setText(value);
    onAnswer(question.id, value);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">
          Teil {question.part}: {question.instruction}
        </CardTitle>
        <div className="flex flex-wrap gap-2 mt-2">
          {question.prompts.map((prompt, i) => (
            <Badge key={i} variant="secondary" className="text-sm">
              {prompt}
            </Badge>
          ))}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {supported && !disabled && (
          <Button
            onClick={toggleRecording}
            variant={recording ? "destructive" : "default"}
            size="sm"
          >
            {recording ? "Stop Recording" : "Start Speaking"}
          </Button>
        )}

        {!supported && !disabled && (
          <p className="text-sm text-muted-foreground">
            Speech recognition not available. Please type your response below.
          </p>
        )}

        <Textarea
          value={text}
          onChange={(e) => handleTextChange(e.target.value)}
          placeholder={
            supported
              ? "Your speech will appear here, or type your response..."
              : "Type your spoken response here in German..."
          }
          rows={4}
          disabled={disabled}
        />

        {result && (
          <div className="space-y-2">
            <Badge variant={result.score >= result.maxScore * 0.6 ? "default" : "destructive"}>
              {result.score}/{result.maxScore} points
            </Badge>
            {result.feedback && (
              <div className="p-3 bg-muted rounded text-sm">
                <p className="font-medium mb-1">Feedback:</p>
                <p>{result.feedback}</p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
