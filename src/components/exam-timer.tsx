"use client";

import { useState, useEffect, useCallback } from "react";
import { Badge } from "@/components/ui/badge";

interface ExamTimerProps {
  timeLimit: number; // seconds
  onTimeUp: () => void;
  running: boolean;
}

export function ExamTimer({ timeLimit, onTimeUp, running }: ExamTimerProps) {
  const [secondsLeft, setSecondsLeft] = useState(timeLimit);

  useEffect(() => {
    setSecondsLeft(timeLimit);
  }, [timeLimit]);

  const handleTimeUp = useCallback(() => onTimeUp(), [onTimeUp]);

  useEffect(() => {
    if (!running) return;
    if (secondsLeft <= 0) {
      handleTimeUp();
      return;
    }

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          handleTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [running, secondsLeft, handleTimeUp]);

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const isLow = secondsLeft < 60;
  const isWarning = secondsLeft < 5 * 60;

  return (
    <Badge
      variant={isLow ? "destructive" : isWarning ? "secondary" : "outline"}
      className={`text-lg font-mono px-4 py-1 ${isLow ? "animate-pulse" : ""}`}
    >
      {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
    </Badge>
  );
}

export function useElapsedTime(running: boolean) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [running]);

  return elapsed;
}
