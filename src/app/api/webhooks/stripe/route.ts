import { PaymentStatus } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireEnv } from "@/lib/env";
import { getStripe } from "@/lib/payments/stripe";

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Stripe-Signatur fehlt." }, { status: 400 });
  }

  const stripe = getStripe();
  const rawBody = await request.text();
  const event = stripe.webhooks.constructEvent(rawBody, signature, requireEnv("STRIPE_WEBHOOK_SECRET"));

  if (event.type === "payment_intent.succeeded" || event.type === "payment_intent.payment_failed") {
    const paymentIntent = event.data.object;
    const orderId = typeof paymentIntent.metadata.orderId === "string" ? paymentIntent.metadata.orderId : null;

    if (orderId) {
      const status = event.type === "payment_intent.succeeded" ? PaymentStatus.PAID : PaymentStatus.FAILED;
      await prisma.order.update({
        where: { id: orderId },
        data: {
          paymentStatus: status,
          payments: {
            create: {
              provider: "stripe",
              providerPaymentId: paymentIntent.id,
              amountCents: paymentIntent.amount,
              status,
              rawPayload: paymentIntent as never
            }
          }
        }
      });
    }
  }

  return NextResponse.json({ received: true });
}
