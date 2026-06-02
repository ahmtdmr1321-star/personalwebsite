import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { assertSameOrigin } from "@/lib/security/csrf";
import { addressSchema } from "@/lib/validation/schemas";

export async function GET() {
  const { session, response } = await requireUser();
  if (response || !session) return response;

  const addresses = await prisma.address.findMany({
    where: { userId: session.user.id },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }]
  });

  return NextResponse.json({ addresses });
}

export async function POST(request: Request) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;

  const { session, response } = await requireUser();
  if (response || !session) return response;

  const payload = addressSchema.safeParse(await request.json());
  if (!payload.success) {
    return NextResponse.json({ error: "Bitte prüfen Sie die Adresse.", issues: payload.error.flatten() }, { status: 400 });
  }

  if (payload.data.isDefault) {
    await prisma.address.updateMany({
      where: { userId: session.user.id },
      data: { isDefault: false }
    });
  }

  const address = await prisma.address.create({
    data: {
      ...payload.data,
      userId: session.user.id
    }
  });

  return NextResponse.json({ address }, { status: 201 });
}
