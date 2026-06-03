import type { Order, OrderItem } from "@prisma/client";
import {
  renderCustomerOrderConfirmation,
  renderOrderStatusUpdate,
  renderRestaurantOrderNotification
} from "@/lib/email-templates";
import { sendEmail } from "@/lib/email/send-email";
import { getEnv } from "@/lib/env";

type OrderWithItems = Order & {
  items: OrderItem[];
};

function toEmailOrder(order: OrderWithItems) {
  const fulfillmentType: "Lieferung" | "Abholung" =
    order.fulfillmentType === "DELIVERY" ? "Lieferung" : "Abholung";

  return {
    orderNumber: order.orderNumber,
    customerName: `${order.customerFirstName} ${order.customerLastName}`,
    fulfillmentType,
    paymentMethod: order.paymentMethod.replaceAll("_", " "),
    paymentStatus: order.paymentStatus.replaceAll("_", " "),
    total: order.totalCents / 100,
    items: order.items.map((item) => ({
      name: item.productName,
      quantity: item.quantity,
      total: item.totalPriceCents / 100,
      options: Array.isArray(item.selectedOptions)
        ? item.selectedOptions
            .map((option) =>
              typeof option === "object" && option && "name" in option ? String(option.name) : null
            )
            .filter((value): value is string => Boolean(value))
        : []
    })),
    estimatedTime: order.fulfillmentType === "DELIVERY" ? "ca. 30 - 60 Minuten" : "ca. 20 - 30 Minuten"
  };
}

export async function sendOrderCreatedEmails(order: OrderWithItems) {
  const emailOrder = toEmailOrder(order);
  await sendEmail({
    to: order.customerEmail,
    subject: `Ihre Bestellung ${order.orderNumber} bei Mira Döner und Pizzahaus`,
    html: renderCustomerOrderConfirmation(emailOrder)
  });

  const restaurantEmail = getEnv("RESTAURANT_ORDER_EMAIL");
  if (restaurantEmail) {
    await sendEmail({
      to: restaurantEmail,
      subject: `Neue Bestellung ${order.orderNumber}`,
      html: renderRestaurantOrderNotification(emailOrder)
    });
  }
}

export async function sendOrderStatusEmail(order: Order, message?: string) {
  const statusText = order.status.replaceAll("_", " ");
  await sendEmail({
    to: order.customerEmail,
    subject: `Statusupdate zu Bestellung ${order.orderNumber}`,
    html: renderOrderStatusUpdate(
      order.orderNumber,
      statusText,
      message ?? `Der neue Status Ihrer Bestellung lautet: ${statusText}.`
    )
  });
}
