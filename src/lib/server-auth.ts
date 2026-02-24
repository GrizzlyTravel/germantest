import { NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase-admin";

function extractBearerToken(req: Request): string | null {
  const header = req.headers.get("authorization");
  if (!header) return null;
  const [scheme, token] = header.split(" ");
  if (scheme?.toLowerCase() !== "bearer" || !token) return null;
  return token;
}

export async function getUserIdFromRequest(req: Request): Promise<string | null> {
  try {
    const token = extractBearerToken(req);
    if (!token) return null;

    const decoded = await adminAuth.verifyIdToken(token);
    return decoded.uid;
  } catch {
    return null;
  }
}

export function unauthorizedResponse() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}
