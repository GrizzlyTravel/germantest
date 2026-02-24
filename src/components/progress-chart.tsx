"use client";

import { UserProgress, ExamSection } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

const SECTION_LABELS: Record<ExamSection, { name: string; color: string }> = {
  lesen: { name: "Lesen (Reading)", color: "bg-blue-500" },
  hoeren: { name: "Hören (Listening)", color: "bg-green-500" },
  schreiben: { name: "Schreiben (Writing)", color: "bg-yellow-500" },
  sprechen: { name: "Sprechen (Speaking)", color: "bg-purple-500" },
  full: { name: "Full Exam", color: "bg-red-500" },
};

export function ProgressChart({ progress }: { progress: UserProgress }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Practice" value={progress.totalAttempts} label="sessions" />
        <StatCard title="Average Score" value={`${progress.averageScore}%`} label="overall" />
        <StatCard title="Current Streak" value={progress.streakDays} label="days" />
        <StatCard
          title="Weak Areas"
          value={progress.weakAreas.length > 0 ? progress.weakAreas.length : "None"}
          label={progress.weakAreas.length > 0 ? "sections need work" : "Great job!"}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Section Performance</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {(["lesen", "hoeren", "schreiben", "sprechen"] as ExamSection[]).map(
            (section) => {
              const data = progress.sectionScores[section];
              const label = SECTION_LABELS[section];
              return (
                <div key={section}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">{label.name}</span>
                    <span className="text-sm text-muted-foreground">
                      {data.count > 0
                        ? `${data.avg}% avg | ${data.best}% best | ${data.count} attempts`
                        : "No attempts yet"}
                    </span>
                  </div>
                  <Progress value={data.avg} className="h-2" />
                </div>
              );
            }
          )}
        </CardContent>
      </Card>

      {progress.recentAttempts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {progress.recentAttempts.map((attempt) => (
                <div
                  key={attempt.id}
                  className="flex items-center justify-between py-2 border-b last:border-0"
                >
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">
                      {SECTION_LABELS[attempt.section]?.name || attempt.section}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {new Date(attempt.date).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">
                      {attempt.score}/{attempt.maxScore}
                    </span>
                    <Badge
                      variant={
                        attempt.maxScore > 0 &&
                        attempt.score / attempt.maxScore >= 0.6
                          ? "default"
                          : "destructive"
                      }
                    >
                      {attempt.maxScore > 0
                        ? Math.round((attempt.score / attempt.maxScore) * 100)
                        : 0}
                      %
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {progress.weakAreas.length > 0 && (
        <Card className="border-yellow-500">
          <CardHeader>
            <CardTitle>Areas to Improve</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {progress.weakAreas.map((section) => (
                <Badge key={section} variant="secondary">
                  {SECTION_LABELS[section]?.name || section} ({progress.sectionScores[section].avg}%)
                </Badge>
              ))}
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              These sections are below 60%. Practice more to improve!
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  label,
}: {
  title: string;
  value: string | number;
  label: string;
}) {
  return (
    <Card>
      <CardContent className="pt-6">
        <p className="text-sm text-muted-foreground">{title}</p>
        <p className="text-3xl font-bold">{value}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </CardContent>
    </Card>
  );
}
