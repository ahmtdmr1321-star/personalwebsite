import { PaymentStatus } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getStripe } from "@/lib/payments/stripe";
import { assertSameOrigin } from "@/lib/security/csrf";
import { rateLimit } from "@/lib/security/rate-limit";
import { stripeIntentSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;

  const limited = rateLimit(request, "stripe-intent", 20, 60_000);
  if (limited) return limited;

  const payload = stripeIntentSchema.safeParse(await request.json());
  if (!payload.success) {
    return NextResponse.json({ error: "Ungültige Bestellung." }, { status: 400 });
  }

  const order = await prisma.order.findUnique({ where: { id: payload.data.orderId } });
  if (!order) {
    return NextResponse.json({ error: "Bestellung wurde nicht gefunden." }, { status: 404 });
  }

  if (!["STRIPE_CARD", "STRIPE_APPLE_PAY", "STRIPE_GOOGLE_PAY"].includes(order.paymentMethod)) {
    return NextResponse.json({ error: "Diese Bestellung ist nicht für Stripe-Zahlung vorgesehen." }, { status: 400 });
  }

  const paymentIntent = await getStripe().paymentIntents.create({
    amount: order.totalCents,
    currency: "eur",
    automatic_payment_methods: { enabled: true },
    metadata: {
      orderId: order.id,
      orderNumber: order.orderNumber
    }
  });

  await prisma.order.update({
    where: { id: order.id },
    data: {
      stripePaymentId: paymentIntent.id,
      payments: {
        create: {
          provider: "stripe",
          providerPaymentId: paymentIntent.id,
          amountCents: order.totalCents,
          status: PaymentStatus.PENDING,
          rawPayload: paymentIntent as never
        }
      }
    }
  });

  return NextResponse.json({
    clientSecret: paymentIntent.client_secret,
    paymentIntentId: paymentIntent.id
  });
}
