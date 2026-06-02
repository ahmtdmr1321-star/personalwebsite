import { PaymentStatus } from "@prisma/client";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth/options";
import { prisma } from "@/lib/db/prisma";
import { sendOrderCreatedEmails } from "@/lib/email/order-emails";
import { generateOrderNumber } from "@/lib/orders/order-number";
import { priceOrder, toOrderItemCreateInput } from "@/lib/orders/pricing";
import { assertSameOrigin } from "@/lib/security/csrf";
import { rateLimit } from "@/lib/security/rate-limit";
import { createOrderSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;

  const limited = rateLimit(request, "orders-create", 12, 60_000);
  if (limited) return limited;

  const payload = createOrderSchema.safeParse(await request.json());
  if (!payload.success) {
    return NextResponse.json({ error: "Bitte prüfen Sie Ihre Bestellung.", issues: payload.error.flatten() }, { status: 400 });
  }

  if (payload.data.fulfillmentType === "DELIVERY" && !payload.data.deliveryAddress) {
    return NextResponse.json({ error: "Für Lieferungen ist eine Lieferadresse erforderlich." }, { status: 400 });
  }

  if (payload.data.paymentMethod === "CASH_ON_DELIVERY" && payload.data.fulfillmentType !== "DELIVERY") {
    return NextResponse.json({ error: "Barzahlung bei Lieferung ist nur für Lieferbestellungen möglich." }, { status: 400 });
  }

  if (payload.data.paymentMethod === "CASH_ON_PICKUP" && payload.data.fulfillmentType !== "PICKUP") {
    return NextResponse.json({ error: "Barzahlung bei Abholung ist nur für Abholbestellungen möglich." }, { status: 400 });
  }

  try {
    const session = await getServerSession(authOptions);
    const pricedOrder = await priceOrder(payload.data);
    const orderNumber = await generateOrderNumber();

    const order = await prisma.$transaction(async (tx) => {
      const address =
        payload.data.fulfillmentType === "DELIVERY" && payload.data.deliveryAddress
          ? await tx.address.create({
              data: {
                ...payload.data.deliveryAddress,
                userId: session?.user?.id
              }
            })
          : null;

      return tx.order.create({
        data: {
          orderNumber,
          userId: session?.user?.id,
          fulfillmentType: payload.data.fulfillmentType,
          paymentMethod: payload.data.paymentMethod,
          paymentStatus: payload.data.paymentMethod.startsWith("CASH_")
            ? PaymentStatus.CASH_PENDING
            : PaymentStatus.PENDING,
          customerEmail: payload.data.customer.email.toLowerCase(),
          customerPhone: payload.data.customer.phone,
          customerFirstName: payload.data.customer.firstName,
          customerLastName: payload.data.customer.lastName,
          deliveryAddressId: address?.id,
          deliveryZoneId: pricedOrder.deliveryZone?.id,
          subtotalCents: pricedOrder.subtotalCents,
          discountCents: pricedOrder.discountCents,
          deliveryFeeCents: pricedOrder.deliveryFeeCents,
          totalCents: pricedOrder.totalCents,
          taxCents: pricedOrder.taxCents,
          couponId: pricedOrder.coupon?.id,
          customerNote: payload.data.customerNote,
          requestedTime: payload.data.requestedTime ? new Date(payload.data.requestedTime) : null,
          items: {
            create: pricedOrder.items.map(toOrderItemCreateInput)
          },
          payments: {
            create: {
              provider: payload.data.paymentMethod.startsWith("CASH_") ? "cash" : "pending",
              amountCents: pricedOrder.totalCents,
              status: payload.data.paymentMethod.startsWith("CASH_")
                ? PaymentStatus.CASH_PENDING
                : PaymentStatus.PENDING
            }
          },
          statusEvents: {
            create: {
              status: "PENDING",
              message: "Bestellung wurde erstellt."
            }
          }
        },
        include: { items: true, payments: true, statusEvents: true }
      });
    });

    await sendOrderCreatedEmails(order);

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Bestellung konnte nicht erstellt werden." },
      { status: 400 }
    );
  }
}
