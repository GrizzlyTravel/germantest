"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/components/auth-provider";

const sections = [
  {
    key: "lesen",
    title: "Lesen",
    subtitle: "Reading",
    description: "Read German texts, notices, and signs. Answer comprehension questions across 3 parts.",
    parts: ["Part 1: Matching (5 pts)", "Part 2: True/False (5 pts)", "Part 3: Multiple Choice (5 pts)"],
    time: "25 minutes",
    points: "15 points",
  },
  {
    key: "hoeren",
    title: "Hören",
    subtitle: "Listening",
    description: "Listen to German audio (text-to-speech). Answer questions about what you hear.",
    parts: ["Part 1: True/False (5 pts)", "Part 2: Multiple Choice (5 pts)", "Part 3: True/False (5 pts)"],
    time: "20 minutes",
    points: "15 points",
  },
  {
    key: "schreiben",
    title: "Schreiben",
    subtitle: "Writing",
    description: "Fill in a form with personal information and write a short German message.",
    parts: ["Part 1: Form Fill (5 pts)", "Part 2: Short Message (10 pts)"],
    time: "20 minutes",
    points: "15 points",
  },
  {
    key: "sprechen",
    title: "Sprechen",
    subtitle: "Speaking",
    description: "Introduce yourself, ask/answer questions, and make polite requests in German.",
    parts: ["Part 1: Introduce Yourself (5 pts)", "Part 2: Ask & Answer (5 pts)", "Part 3: Requests (5 pts)"],
    time: "15 minutes",
    points: "15 points",
  },
];

export default function PracticePage() {
  const { status } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  if (status !== "authenticated") return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Practice Sections</h1>
        <p className="text-muted-foreground mt-2">
          Choose a section to practice. Each session generates fresh AI-powered questions.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        {sections.map((section) => (
          <Card key={section.key} className="flex flex-col">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>
                  {section.title}{" "}
                  <span className="text-muted-foreground text-sm font-normal">
                    ({section.subtitle})
                  </span>
                </span>
                <div className="flex gap-2">
                  <Badge variant="outline">{section.points}</Badge>
                  <Badge variant="secondary">{section.time}</Badge>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col">
              <p className="text-sm text-muted-foreground mb-4">
                {section.description}
              </p>
              <ul className="text-sm space-y-1 mb-6">
                {section.parts.map((part, i) => (
                  <li key={i} className="text-muted-foreground">
                    {part}
                  </li>
                ))}
              </ul>
              <div className="mt-auto">
                <Link href={`/practice/${section.key}`}>
                  <Button className="w-full">Start Practice</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
