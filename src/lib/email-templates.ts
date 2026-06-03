import { formatPrice, restaurant } from "@/lib/restaurant-data";

type EmailOrderItem = {
  name: string;
  quantity: number;
  total: number;
  options?: string[];
};

type EmailOrder = {
  orderNumber: string;
  customerName: string;
  fulfillmentType: "Abholung" | "Lieferung";
  paymentMethod: string;
  paymentStatus: string;
  total: number;
  items: EmailOrderItem[];
  deliveryAddress?: string;
  estimatedTime?: string;
};

function renderItems(items: EmailOrderItem[]) {
  return items
    .map(
      (item) => `
        <tr>
          <td style="padding:12px;border-bottom:1px solid #ead8c9;">
            <strong>${item.quantity} x ${item.name}</strong>
            ${item.options?.length ? `<br><span style="color:#78675f;">${item.options.join(", ")}</span>` : ""}
          </td>
          <td style="padding:12px;border-bottom:1px solid #ead8c9;text-align:right;">
            ${formatPrice(item.total)}
          </td>
        </tr>`
    )
    .join("");
}

function baseTemplate(preheader: string, headline: string, content: string) {
  return `<!doctype html>
<html lang="de">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${headline}</title>
  </head>
  <body style="margin:0;background:#fff7ed;font-family:Arial,sans-serif;color:#211713;">
    <span style="display:none;visibility:hidden;opacity:0;">${preheader}</span>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#fff7ed;padding:24px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;background:#ffffff;border-radius:24px;overflow:hidden;border:1px solid #ead8c9;">
            <tr>
              <td style="background:#c2410c;color:#ffffff;padding:28px;">
                <strong style="font-size:18px;">${restaurant.name}</strong>
                <h1 style="margin:12px 0 0;font-size:30px;line-height:1.1;">${headline}</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:28px;">
                ${content}
              </td>
            </tr>
            <tr>
              <td style="padding:20px 28px;background:#21130f;color:#f2d8c4;">
                ${restaurant.address}, ${restaurant.postalCode} ${restaurant.city}<br>
                ${restaurant.email} · ${restaurant.phone}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function renderCustomerOrderConfirmation(order: EmailOrder) {
  return baseTemplate(
    `Ihre Bestellung ${order.orderNumber} ist eingegangen.`,
    "Vielen Dank für Ihre Bestellung",
    `
      <p>Hallo ${order.customerName},</p>
      <p>Ihre Bestellung <strong>${order.orderNumber}</strong> ist bei uns eingegangen.</p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;margin:18px 0;">
        ${renderItems(order.items)}
        <tr>
          <td style="padding:12px;text-align:right;"><strong>Gesamtbetrag</strong></td>
          <td style="padding:12px;text-align:right;"><strong>${formatPrice(order.total)}</strong></td>
        </tr>
      </table>
      <p><strong>Bestellart:</strong> ${order.fulfillmentType}</p>
      ${order.deliveryAddress ? `<p><strong>Lieferadresse:</strong> ${order.deliveryAddress}</p>` : ""}
      <p><strong>Zahlungsart:</strong> ${order.paymentMethod}<br><strong>Zahlungsstatus:</strong> ${order.paymentStatus}</p>
      ${order.estimatedTime ? `<p><strong>Voraussichtliche Zeit:</strong> ${order.estimatedTime}</p>` : ""}
      <p>Sie erhalten weitere Status-Updates automatisch per E-Mail.</p>
    `
  );
}

export function renderRestaurantOrderNotification(order: EmailOrder) {
  return baseTemplate(
    `Neue Bestellung ${order.orderNumber} erhalten.`,
    `Neue Bestellung ${order.orderNumber}`,
    `
      <p>Es ist eine neue Bestellung eingegangen.</p>
      <p><strong>Kunde:</strong> ${order.customerName}<br>
      <strong>Art:</strong> ${order.fulfillmentType}<br>
      <strong>Zahlung:</strong> ${order.paymentMethod} (${order.paymentStatus})</p>
      ${order.deliveryAddress ? `<p><strong>Lieferadresse:</strong> ${order.deliveryAddress}</p>` : ""}
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;margin:18px 0;">
        ${renderItems(order.items)}
        <tr>
          <td style="padding:12px;text-align:right;"><strong>Gesamtbetrag</strong></td>
          <td style="padding:12px;text-align:right;"><strong>${formatPrice(order.total)}</strong></td>
        </tr>
      </table>
      <p>Bitte Bestellung im Admin-Dashboard bestätigen und Status aktualisieren.</p>
    `
  );
}

export function renderOrderStatusUpdate(orderNumber: string, status: string, message: string) {
  return baseTemplate(
    `Status-Update für Bestellung ${orderNumber}: ${status}.`,
    `Ihre Bestellung ist jetzt: ${status}`,
    `
      <p>Ihre Bestellung <strong>${orderNumber}</strong> wurde aktualisiert.</p>
      <p>${message}</p>
      <p>Vielen Dank für Ihre Bestellung bei ${restaurant.name}.</p>
    `
  );
}
