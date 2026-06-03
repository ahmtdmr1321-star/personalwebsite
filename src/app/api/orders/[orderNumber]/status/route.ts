import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

type Params = {
  params: Promise<{ orderNumber: string }>;
};

export async function GET(_request: Request, { params }: Params) {
  const { orderNumber } = await params;
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    select: {
      orderNumber: true,
      status: true,
      paymentStatus: true,
      fulfillmentType: true,
      totalCents: true,
      createdAt: true,
      updatedAt: true,
      statusEvents: {
        orderBy: { createdAt: "asc" },
        select: {
          status: true,
          message: true,
          createdAt: true
        }
      }
    }
  });

  if (!order) {
    return NextResponse.json({ error: "Bestellung wurde nicht gefunden." }, { status: 404 });
  }

  return NextResponse.json({ order });
}
