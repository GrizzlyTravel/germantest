"use client";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface SpeechPlayerProps {
  text: string;
  label?: string;
  showTranscript?: boolean;
}

export function SpeechPlayer({ text, label, showTranscript = false }: SpeechPlayerProps) {
  const hasSpeechSynthesis =
    typeof window !== "undefined" && Boolean(window.speechSynthesis);
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(hasSpeechSynthesis);
  const [showText, setShowText] = useState(showTranscript || !hasSpeechSynthesis);
  const [playCount, setPlayCount] = useState(0);

  const speak = useCallback(() => {
    if (!window.speechSynthesis) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "de-DE";
    utterance.rate = 0.85;

    // Try to find a German voice
    const voices = window.speechSynthesis.getVoices();
    const germanVoice = voices.find((v) => v.lang.startsWith("de"));
    if (germanVoice) {
      utterance.voice = germanVoice;
    }

    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => {
      setSpeaking(false);
      setPlayCount((c) => c + 1);
    };
    utterance.onerror = () => {
      setSpeaking(false);
      setSupported(false);
      setShowText(true);
    };

    window.speechSynthesis.speak(utterance);
  }, [text]);

  const stop = useCallback(() => {
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  }, []);

  return (
    <Card>
      <CardContent className="pt-4">
        {label && <p className="text-sm font-medium mb-2">{label}</p>}

        <div className="flex items-center gap-2">
          {supported && (
            <>
              <Button
                onClick={speaking ? stop : speak}
                variant={speaking ? "destructive" : "default"}
                size="sm"
              >
                {speaking ? "Stop" : playCount > 0 ? "Play Again" : "Play Audio"}
              </Button>
              {playCount > 0 && (
                <span className="text-xs text-muted-foreground">
                  Played {playCount} time{playCount !== 1 ? "s" : ""}
                </span>
              )}
            </>
          )}
          {!showTranscript && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowText((v) => !v)}
            >
              {showText ? "Hide Transcript" : "Show Transcript"}
            </Button>
          )}
        </div>

        {showText && (
          <div className="mt-3 p-3 bg-muted rounded text-sm whitespace-pre-wrap">
            {text}
          </div>
        )}

        {!supported && (
          <p className="text-xs text-muted-foreground mt-2">
            Text-to-speech not supported. Transcript shown above.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
