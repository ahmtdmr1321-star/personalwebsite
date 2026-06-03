import { PaymentStatus } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { createPayPalOrder } from "@/lib/payments/paypal";
import { assertSameOrigin } from "@/lib/security/csrf";
import { rateLimit } from "@/lib/security/rate-limit";
import { paypalCreateOrderSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;

  const limited = rateLimit(request, "paypal-create", 20, 60_000);
  if (limited) return limited;

  const payload = paypalCreateOrderSchema.safeParse(await request.json());
  if (!payload.success) {
    return NextResponse.json({ error: "Ungültige Bestellung." }, { status: 400 });
  }

  const order = await prisma.order.findUnique({ where: { id: payload.data.orderId } });
  if (!order) {
    return NextResponse.json({ error: "Bestellung wurde nicht gefunden." }, { status: 404 });
  }

  if (order.paymentMethod !== "PAYPAL") {
    return NextResponse.json({ error: "Diese Bestellung ist nicht für PayPal vorgesehen." }, { status: 400 });
  }

  const paypalOrder = await createPayPalOrder(order.orderNumber, order.totalCents);

  await prisma.order.update({
    where: { id: order.id },
    data: {
      paypalOrderId: paypalOrder.id,
      payments: {
        create: {
          provider: "paypal",
          providerPaymentId: paypalOrder.id,
          amountCents: order.totalCents,
          status: PaymentStatus.PENDING,
          rawPayload: paypalOrder as never
        }
      }
    }
  });

  return NextResponse.json({ paypalOrder });
}
