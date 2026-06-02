import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { assertSameOrigin } from "@/lib/security/csrf";
import { deliveryZoneSchema } from "@/lib/validation/schemas";

type Params = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, { params }: Params) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;

  const { response } = await requireAdmin();
  if (response) return response;

  const payload = deliveryZoneSchema.safeParse(await request.json());
  if (!payload.success) {
    return NextResponse.json({ error: "Bitte prüfen Sie die Lieferzone.", issues: payload.error.flatten() }, { status: 400 });
  }

  const { id } = await params;
  const deliveryZone = await prisma.deliveryZone.update({ where: { id }, data: payload.data });
  return NextResponse.json({ deliveryZone });
}

export async function DELETE(request: Request, { params }: Params) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;

  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;
  const deliveryZone = await prisma.deliveryZone.update({ where: { id }, data: { isActive: false } });
  return NextResponse.json({ deliveryZone });
}
