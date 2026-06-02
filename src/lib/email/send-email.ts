import nodemailer from "nodemailer";
import { Resend } from "resend";
import { getEnv, requireEnv } from "@/lib/env";

type SendEmailInput = {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
};

function getFromAddress() {
  return getEnv("EMAIL_FROM") ?? "Mira Döner und Pizzahaus <bestellung@miradoenerpizza.de>";
}

function htmlToText(html: string) {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function sendWithResend(input: SendEmailInput) {
  const apiKey = getEnv("RESEND_API_KEY");
  if (!apiKey) {
    return false;
  }

  const resend = new Resend(apiKey);
  await resend.emails.send({
    from: getFromAddress(),
    to: input.to,
    subject: input.subject,
    html: input.html,
    text: input.text ?? htmlToText(input.html)
  });

  return true;
}

async function sendWithSmtp(input: SendEmailInput) {
  const host = getEnv("SMTP_HOST");
  const user = getEnv("SMTP_USER");
  const pass = getEnv("SMTP_PASSWORD");

  if (!host || !user || !pass) {
    return false;
  }

  const transporter = nodemailer.createTransport({
    host,
    port: Number(getEnv("SMTP_PORT") ?? 587),
    secure: getEnv("SMTP_SECURE") === "true",
    auth: { user, pass }
  });

  await transporter.sendMail({
    from: getFromAddress(),
    to: Array.isArray(input.to) ? input.to.join(",") : input.to,
    subject: input.subject,
    html: input.html,
    text: input.text ?? htmlToText(input.html)
  });

  return true;
}

export async function sendEmail(input: SendEmailInput) {
  if (await sendWithResend(input)) {
    return;
  }

  if (await sendWithSmtp(input)) {
    return;
  }

  requireEnv("RESEND_API_KEY or SMTP_HOST/SMTP_USER/SMTP_PASSWORD");
}
