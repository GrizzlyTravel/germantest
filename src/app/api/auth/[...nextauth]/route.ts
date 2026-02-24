import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json(
    { error: "NextAuth has been removed. Use Firebase Auth." },
    { status: 410 }
  );
}

export const POST = GET;
