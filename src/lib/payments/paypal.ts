import { requireEnv } from "@/lib/env";

function getPayPalBaseUrl() {
  return process.env.PAYPAL_ENVIRONMENT === "live"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";
}

async function getAccessToken() {
  const credentials = Buffer.from(
    `${requireEnv("PAYPAL_CLIENT_ID")}:${requireEnv("PAYPAL_CLIENT_SECRET")}`
  ).toString("base64");

  const response = await fetch(`${getPayPalBaseUrl()}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: "grant_type=client_credentials"
  });

  if (!response.ok) {
    throw new Error("PayPal Zugriffstoken konnte nicht erstellt werden.");
  }

  const data = (await response.json()) as { access_token: string };
  return data.access_token;
}

export async function verifyPayPalWebhook(headers: Headers, body: unknown) {
  const webhookId = requireEnv("PAYPAL_WEBHOOK_ID");
  const accessToken = await getAccessToken();
  const response = await fetch(`${getPayPalBaseUrl()}/v1/notifications/verify-webhook-signature`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      auth_algo: headers.get("paypal-auth-algo"),
      cert_url: headers.get("paypal-cert-url"),
      transmission_id: headers.get("paypal-transmission-id"),
      transmission_sig: headers.get("paypal-transmission-sig"),
      transmission_time: headers.get("paypal-transmission-time"),
      webhook_id: webhookId,
      webhook_event: body
    })
  });

  if (!response.ok) {
    return false;
  }

  const data = (await response.json()) as { verification_status: string };
  return data.verification_status === "SUCCESS";
}

export async function createPayPalOrder(orderNumber: string, amountCents: number) {
  const accessToken = await getAccessToken();
  const response = await fetch(`${getPayPalBaseUrl()}/v2/checkout/orders`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [
        {
          reference_id: orderNumber,
          amount: {
            currency_code: "EUR",
            value: (amountCents / 100).toFixed(2)
          }
        }
      ]
    })
  });

  if (!response.ok) {
    throw new Error("PayPal Bestellung konnte nicht erstellt werden.");
  }

  return (await response.json()) as { id: string; status: string; links?: Array<{ href: string; rel: string }> };
}

export async function capturePayPalOrder(paypalOrderId: string) {
  const accessToken = await getAccessToken();
  const response = await fetch(`${getPayPalBaseUrl()}/v2/checkout/orders/${paypalOrderId}/capture`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json"
    }
  });

  if (!response.ok) {
    throw new Error("PayPal Zahlung konnte nicht abgeschlossen werden.");
  }

  return (await response.json()) as { id: string; status: string };
}
