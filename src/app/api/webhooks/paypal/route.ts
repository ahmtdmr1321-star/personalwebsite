import { PaymentStatus } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { verifyPayPalWebhook } from "@/lib/payments/paypal";

type PayPalWebhookEvent = {
  event_type?: string;
  resource?: {
    id?: string;
    status?: string;
    purchase_units?: Array<{ reference_id?: string }>;
    amount?: { value?: string };
  };
};

export async function POST(request: Request) {
  const event = (await request.json()) as PayPalWebhookEvent;
  const verified = await verifyPayPalWebhook(request.headers, event);

  if (!verified) {
    return NextResponse.json({ error: "PayPal-Webhook konnte nicht verifiziert werden." }, { status: 400 });
  }

  const paypalOrderId = event.resource?.id;
  const orderNumber = event.resource?.purchase_units?.[0]?.reference_id;
  const status = event.event_type?.includes("COMPLETED") ? PaymentStatus.PAID : PaymentStatus.PENDING;

  if (paypalOrderId || orderNumber) {
    const filters = [
      paypalOrderId ? { paypalOrderId } : null,
      orderNumber ? { orderNumber } : null
    ].filter((filter): filter is { paypalOrderId: string } | { orderNumber: string } => Boolean(filter));

    await prisma.order.updateMany({
      where: { OR: filters },
      data: { paymentStatus: status }
    });

    const order = await prisma.order.findFirst({
      where: { OR: filters }
    });

    if (order) {
      await prisma.payment.create({
        data: {
          orderId: order.id,
          provider: "paypal",
          providerPaymentId: paypalOrderId,
          amountCents: order.totalCents,
          status,
          rawPayload: event as never
        }
      });
    }
  }

  return NextResponse.json({ received: true });
}
