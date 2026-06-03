import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { assertSameOrigin } from "@/lib/security/csrf";
import { productSchema } from "@/lib/validation/schemas";

export async function GET() {
  const { response } = await requireAdmin();
  if (response) return response;

  const products = await prisma.product.findMany({
    orderBy: [{ category: { sortOrder: "asc" } }, { number: "asc" }, { name: "asc" }],
    include: {
      category: true,
      variants: { orderBy: { sortOrder: "asc" } },
      options: { orderBy: { sortOrder: "asc" } }
    }
  });

  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;

  const { response } = await requireAdmin();
  if (response) return response;

  const payload = productSchema.safeParse(await request.json());
  if (!payload.success) {
    return NextResponse.json({ error: "Bitte prüfen Sie das Produkt.", issues: payload.error.flatten() }, { status: 400 });
  }

  const product = await prisma.product.create({
    data: {
      ...payload.data,
      variants: { create: payload.data.variants },
      options: { create: payload.data.options }
    },
    include: { variants: true, options: true }
  });

  return NextResponse.json({ product }, { status: 201 });
}
