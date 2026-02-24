import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Home() {
  return (
    <div className="space-y-12">
      <section className="text-center py-12">
        <h1 className="text-4xl font-bold mb-4">
          Start Deutsch 1 (A1) Exam Practice
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
          Prepare for the Goethe Institute A1 German exam with AI-generated
          practice questions covering all four exam sections.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/register">
            <Button size="lg">Get Started Free</Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline">
              Sign In
            </Button>
          </Link>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold text-center mb-6">
          All 4 Exam Sections
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <SectionCard
            title="Lesen"
            subtitle="Reading"
            description="Read German texts, signs, and notices. Match, identify true/false, and choose correct answers."
            points="15 points"
            time="25 min"
          />
          <SectionCard
            title="Hören"
            subtitle="Listening"
            description="Listen to conversations, announcements, and statements. Answer comprehension questions."
            points="15 points"
            time="20 min"
          />
          <SectionCard
            title="Schreiben"
            subtitle="Writing"
            description="Fill in forms with personal information and write short messages or emails."
            points="15 points"
            time="20 min"
          />
          <SectionCard
            title="Sprechen"
            subtitle="Speaking"
            description="Introduce yourself, ask and answer questions, and make polite requests."
            points="15 points"
            time="15 min"
          />
        </div>
      </section>

      <section className="text-center py-8">
        <h2 className="text-2xl font-bold mb-4">How It Works</h2>
        <div className="grid gap-8 sm:grid-cols-3 max-w-3xl mx-auto">
          <div>
            <div className="text-3xl mb-2">1</div>
            <h3 className="font-semibold">Practice</h3>
            <p className="text-sm text-muted-foreground">
              AI generates fresh questions every time you practice
            </p>
          </div>
          <div>
            <div className="text-3xl mb-2">2</div>
            <h3 className="font-semibold">Get Feedback</h3>
            <p className="text-sm text-muted-foreground">
              Instant scoring and detailed feedback on your answers
            </p>
          </div>
          <div>
            <div className="text-3xl mb-2">3</div>
            <h3 className="font-semibold">Track Progress</h3>
            <p className="text-sm text-muted-foreground">
              Monitor your improvement and identify weak areas
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function SectionCard({
  title,
  subtitle,
  description,
  points,
  time,
}: {
  title: string;
  subtitle: string;
  description: string;
  points: string;
  time: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {title}
          <span className="text-muted-foreground text-sm font-normal ml-2">
            ({subtitle})
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-4">{description}</p>
        <div className="flex gap-2 text-xs">
          <span className="bg-muted px-2 py-1 rounded">{points}</span>
          <span className="bg-muted px-2 py-1 rounded">{time}</span>
        </div>
      </CardContent>
    </Card>
  );
}
