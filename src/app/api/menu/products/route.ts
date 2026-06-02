import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    orderBy: [{ category: { sortOrder: "asc" } }, { number: "asc" }, { name: "asc" }],
    include: {
      category: true,
      variants: { orderBy: { sortOrder: "asc" } },
      options: { where: { isActive: true }, orderBy: { sortOrder: "asc" } }
    }
  });

  return NextResponse.json({ products });
}
