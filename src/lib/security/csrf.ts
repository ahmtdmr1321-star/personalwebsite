import { NextResponse } from "next/server";
import { getAppUrl, isProduction } from "@/lib/env";

export function assertSameOrigin(request: Request) {
  const method = request.method.toUpperCase();

  if (["GET", "HEAD", "OPTIONS"].includes(method)) {
    return null;
  }

  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  const appHost = new URL(getAppUrl()).host;

  if (!origin) {
    return isProduction()
      ? NextResponse.json({ error: "CSRF-Prüfung fehlgeschlagen." }, { status: 403 })
      : null;
  }

  const originHost = new URL(origin).host;
  if (originHost !== host && originHost !== appHost) {
    return NextResponse.json({ error: "CSRF-Prüfung fehlgeschlagen." }, { status: 403 });
  }

  return null;
}
