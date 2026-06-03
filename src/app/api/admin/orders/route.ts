import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export async function GET(request: Request) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") ?? undefined;

  const orders = await prisma.order.findMany({
    where: status ? { status: status as never } : undefined,
    orderBy: { createdAt: "desc" },
    include: {
      items: true,
      payments: true,
      deliveryAddress: true,
      deliveryZone: true,
      user: { select: { id: true, email: true, firstName: true, lastName: true } }
    },
    take: 100
  });

  return NextResponse.json({ orders });
}
