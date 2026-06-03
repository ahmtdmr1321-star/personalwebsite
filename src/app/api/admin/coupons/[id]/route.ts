import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { assertSameOrigin } from "@/lib/security/csrf";
import { couponSchema } from "@/lib/validation/schemas";

type Params = {
  params: Promise<{ id: string }>;
};

function normalizeCoupon(data: ReturnType<typeof couponSchema.parse>) {
  return {
    ...data,
    code: data.code.toUpperCase().trim(),
    validFrom: data.validFrom ? new Date(data.validFrom) : undefined,
    validUntil: data.validUntil ? new Date(data.validUntil) : undefined
  };
}

export async function PATCH(request: Request, { params }: Params) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;

  const { response } = await requireAdmin();
  if (response) return response;

  const payload = couponSchema.safeParse(await request.json());
  if (!payload.success) {
    return NextResponse.json({ error: "Bitte prüfen Sie den Gutschein.", issues: payload.error.flatten() }, { status: 400 });
  }

  const { id } = await params;
  const coupon = await prisma.coupon.update({ where: { id }, data: normalizeCoupon(payload.data) });
  return NextResponse.json({ coupon });
}

export async function DELETE(request: Request, { params }: Params) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;

  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;
  const coupon = await prisma.coupon.update({ where: { id }, data: { isActive: false } });
  return NextResponse.json({ coupon });
}
