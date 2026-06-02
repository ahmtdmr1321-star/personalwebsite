import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { assertSameOrigin } from "@/lib/security/csrf";
import { deliveryZoneSchema } from "@/lib/validation/schemas";

export async function GET() {
  const { response } = await requireAdmin();
  if (response) return response;

  const deliveryZones = await prisma.deliveryZone.findMany({ orderBy: { name: "asc" } });
  return NextResponse.json({ deliveryZones });
}

export async function POST(request: Request) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;

  const { response } = await requireAdmin();
  if (response) return response;

  const payload = deliveryZoneSchema.safeParse(await request.json());
  if (!payload.success) {
    return NextResponse.json({ error: "Bitte prüfen Sie die Lieferzone.", issues: payload.error.flatten() }, { status: 400 });
  }

  const deliveryZone = await prisma.deliveryZone.create({ data: payload.data });
  return NextResponse.json({ deliveryZone }, { status: 201 });
}
