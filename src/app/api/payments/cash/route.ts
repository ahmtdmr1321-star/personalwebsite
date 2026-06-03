import { PaymentStatus } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { assertSameOrigin } from "@/lib/security/csrf";
import { rateLimit } from "@/lib/security/rate-limit";
import { stripeIntentSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;

  const limited = rateLimit(request, "cash-payment", 20, 60_000);
  if (limited) return limited;

  const payload = stripeIntentSchema.safeParse(await request.json());
  if (!payload.success) {
    return NextResponse.json({ error: "Ungültige Bestellung." }, { status: 400 });
  }

  const order = await prisma.order.findUnique({ where: { id: payload.data.orderId } });
  if (!order) {
    return NextResponse.json({ error: "Bestellung wurde nicht gefunden." }, { status: 404 });
  }

  if (!["CASH_ON_DELIVERY", "CASH_ON_PICKUP"].includes(order.paymentMethod)) {
    return NextResponse.json({ error: "Diese Bestellung ist nicht für Barzahlung vorgesehen." }, { status: 400 });
  }

  const updatedOrder = await prisma.order.update({
    where: { id: order.id },
    data: {
      paymentStatus: PaymentStatus.CASH_PENDING
    }
  });

  return NextResponse.json({ order: updatedOrder });
}
