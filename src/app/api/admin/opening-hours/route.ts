import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { assertSameOrigin } from "@/lib/security/csrf";
import { openingHourSchema } from "@/lib/validation/schemas";

const openingHoursPayloadSchema = openingHourSchema.array().min(1).max(14);

export async function GET() {
  const { response } = await requireAdmin();
  if (response) return response;

  const openingHours = await prisma.openingHour.findMany({ orderBy: { weekday: "asc" } });
  return NextResponse.json({ openingHours });
}

export async function PATCH(request: Request) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;

  const { response } = await requireAdmin();
  if (response) return response;

  const payload = openingHoursPayloadSchema.safeParse(await request.json());
  if (!payload.success) {
    return NextResponse.json({ error: "Bitte prüfen Sie die Öffnungszeiten.", issues: payload.error.flatten() }, { status: 400 });
  }

  await prisma.$transaction([
    prisma.openingHour.deleteMany(),
    ...payload.data.map((entry) => prisma.openingHour.create({ data: entry }))
  ]);

  const openingHours = await prisma.openingHour.findMany({ orderBy: { weekday: "asc" } });
  return NextResponse.json({ openingHours });
}
