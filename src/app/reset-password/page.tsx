"use client";

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function ResetPasswordPage() {
  return (
    <div className="py-12">
      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle>Password Reset</CardTitle>
          <CardDescription>
            Password resets are now handled through Firebase Auth email links.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Use the reset link from your email, or request a new one below.
          </p>
          <Link href="/forgot-password" className="text-primary underline text-sm">
            Request a new reset link
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
