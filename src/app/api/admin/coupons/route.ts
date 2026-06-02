import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { assertSameOrigin } from "@/lib/security/csrf";
import { couponSchema } from "@/lib/validation/schemas";

function normalizeCoupon(data: ReturnType<typeof couponSchema.parse>) {
  return {
    ...data,
    code: data.code.toUpperCase().trim(),
    validFrom: data.validFrom ? new Date(data.validFrom) : undefined,
    validUntil: data.validUntil ? new Date(data.validUntil) : undefined
  };
}

export async function GET() {
  const { response } = await requireAdmin();
  if (response) return response;

  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ coupons });
}

export async function POST(request: Request) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;

  const { response } = await requireAdmin();
  if (response) return response;

  const payload = couponSchema.safeParse(await request.json());
  if (!payload.success) {
    return NextResponse.json({ error: "Bitte prüfen Sie den Gutschein.", issues: payload.error.flatten() }, { status: 400 });
  }

  const coupon = await prisma.coupon.create({ data: normalizeCoupon(payload.data) });
  return NextResponse.json({ coupon }, { status: 201 });
}
