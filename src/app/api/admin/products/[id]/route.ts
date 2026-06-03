import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { assertSameOrigin } from "@/lib/security/csrf";
import { productSchema } from "@/lib/validation/schemas";

type Params = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, { params }: Params) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;

  const { response } = await requireAdmin();
  if (response) return response;

  const payload = productSchema.safeParse(await request.json());
  if (!payload.success) {
    return NextResponse.json({ error: "Bitte prüfen Sie das Produkt.", issues: payload.error.flatten() }, { status: 400 });
  }

  const { id } = await params;
  const product = await prisma.$transaction(async (tx) => {
    await tx.productVariant.deleteMany({ where: { productId: id } });
    await tx.productOption.deleteMany({ where: { productId: id } });

    return tx.product.update({
      where: { id },
      data: {
        ...payload.data,
        variants: { create: payload.data.variants },
        options: { create: payload.data.options }
      },
      include: { variants: true, options: true }
    });
  });

  return NextResponse.json({ product });
}

export async function DELETE(_request: Request, { params }: Params) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;
  const product = await prisma.product.update({
    where: { id },
    data: { isActive: false }
  });

  return NextResponse.json({ product });
}
