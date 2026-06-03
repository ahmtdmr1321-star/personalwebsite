import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { sendOrderStatusEmail } from "@/lib/email/order-emails";
import { assertSameOrigin } from "@/lib/security/csrf";
import { orderStatusSchema } from "@/lib/validation/schemas";

type Params = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, { params }: Params) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;

  const { session, response } = await requireAdmin();
  if (response || !session) return response;

  const payload = orderStatusSchema.safeParse(await request.json());
  if (!payload.success) {
    return NextResponse.json({ error: "Ungültiger Bestellstatus." }, { status: 400 });
  }

  const { id } = await params;
  const order = await prisma.order.update({
    where: { id },
    data: {
      status: payload.data.status,
      statusEvents: {
        create: {
          status: payload.data.status,
          message: payload.data.message,
          createdBy: session.user.id
        }
      }
    }
  });

  await sendOrderStatusEmail(order, payload.data.message);

  return NextResponse.json({ order });
}
