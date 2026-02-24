"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProgressChart } from "@/components/progress-chart";
import { UserProgress } from "@/types";
import { useAuth } from "@/components/auth-provider";
import { authedFetch } from "@/lib/authed-fetch";

export default function DashboardPage() {
  const { user, status } = useAuth();
  const router = useRouter();
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }
    if (status === "authenticated") {
      authedFetch("/api/progress")
        .then((res) => res.json())
        .then((data) => {
          setProgress(data);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [status, router]);

  if (status === "loading" || loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4" />
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {user?.displayName || user?.email}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/practice">
            <Button>Practice</Button>
          </Link>
          <Link href="/exam">
            <Button variant="outline">Mock Exam</Button>
          </Link>
        </div>
      </div>

      {progress && progress.totalAttempts > 0 ? (
        <ProgressChart progress={progress} />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Get Started</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p>You haven&apos;t completed any practice sessions yet.</p>
            <p className="text-muted-foreground">
              Start practicing to see your progress here. Choose a section to begin:
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { href: "/practice/lesen", label: "Lesen (Reading)" },
                { href: "/practice/hoeren", label: "Hören (Listening)" },
                { href: "/practice/schreiben", label: "Schreiben (Writing)" },
                { href: "/practice/sprechen", label: "Sprechen (Speaking)" },
              ].map(({ href, label }) => (
                <Link key={href} href={href}>
                  <Button variant="outline" className="w-full">
                    {label}
                  </Button>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
