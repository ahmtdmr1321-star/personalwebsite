import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { renderPasswordResetEmail } from "@/lib/email/auth-emails";
import { sendEmail } from "@/lib/email/send-email";
import { assertSameOrigin } from "@/lib/security/csrf";
import { rateLimit } from "@/lib/security/rate-limit";
import { passwordResetRequestSchema } from "@/lib/validation/schemas";

function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function POST(request: Request) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;

  const limited = rateLimit(request, "password-reset-request", 5, 60_000);
  if (limited) return limited;

  const payload = passwordResetRequestSchema.safeParse(await request.json());
  if (!payload.success) {
    return NextResponse.json({ error: "Bitte geben Sie eine gültige E-Mail-Adresse ein." }, { status: 400 });
  }

  const email = payload.data.email.toLowerCase().trim();
  const user = await prisma.user.findUnique({ where: { email } });

  if (user) {
    const token = crypto.randomBytes(32).toString("hex");
    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + 60 * 60 * 1000)
      }
    });

    await sendEmail({
      to: user.email,
      subject: "Passwort für Ihr Mira Kundenkonto zurücksetzen",
      html: renderPasswordResetEmail(token)
    });
  }

  return NextResponse.json({
    message: "Wenn ein Konto existiert, wurde eine E-Mail zum Zurücksetzen des Passworts versendet."
  });
}
