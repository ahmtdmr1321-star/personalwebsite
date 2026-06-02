import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const { session, response } = await requireUser();
  if (response || !session) return response;

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      items: true,
      payments: true,
      statusEvents: { orderBy: { createdAt: "asc" } }
    }
  });

  return NextResponse.json({ orders });
}
