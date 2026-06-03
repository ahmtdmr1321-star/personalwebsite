import { PaymentStatus } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { capturePayPalOrder } from "@/lib/payments/paypal";
import { assertSameOrigin } from "@/lib/security/csrf";
import { rateLimit } from "@/lib/security/rate-limit";
import { paypalCaptureSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;

  const limited = rateLimit(request, "paypal-capture", 20, 60_000);
  if (limited) return limited;

  const payload = paypalCaptureSchema.safeParse(await request.json());
  if (!payload.success) {
    return NextResponse.json({ error: "Ungültige PayPal-Zahlung." }, { status: 400 });
  }

  const order = await prisma.order.findUnique({ where: { id: payload.data.orderId } });
  if (!order || order.paypalOrderId !== payload.data.paypalOrderId) {
    return NextResponse.json({ error: "Bestellung wurde nicht gefunden." }, { status: 404 });
  }

  const capture = await capturePayPalOrder(payload.data.paypalOrderId);
  const isPaid = capture.status === "COMPLETED";

  const updatedOrder = await prisma.order.update({
    where: { id: order.id },
    data: {
      paymentStatus: isPaid ? PaymentStatus.PAID : PaymentStatus.FAILED,
      payments: {
        create: {
          provider: "paypal",
          providerPaymentId: capture.id,
          amountCents: order.totalCents,
          status: isPaid ? PaymentStatus.PAID : PaymentStatus.FAILED,
          rawPayload: capture as never
        }
      }
    }
  });

  return NextResponse.json({ order: updatedOrder, capture });
}
