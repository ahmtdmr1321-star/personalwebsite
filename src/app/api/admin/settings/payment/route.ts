import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { assertSameOrigin } from "@/lib/security/csrf";
import { paymentSettingsSchema } from "@/lib/validation/schemas";

const PAYMENT_SETTINGS_KEY = "payment_settings";

export async function GET() {
  const { response } = await requireAdmin();
  if (response) return response;

  const settings = await prisma.setting.findUnique({ where: { key: PAYMENT_SETTINGS_KEY } });
  return NextResponse.json({ settings: settings?.value ?? paymentSettingsSchema.parse({}) });
}

export async function PATCH(request: Request) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;

  const { response } = await requireAdmin();
  if (response) return response;

  const payload = paymentSettingsSchema.safeParse(await request.json());
  if (!payload.success) {
    return NextResponse.json({ error: "Bitte prüfen Sie die Zahlungseinstellungen.", issues: payload.error.flatten() }, { status: 400 });
  }

  const settings = await prisma.setting.upsert({
    where: { key: PAYMENT_SETTINGS_KEY },
    create: { key: PAYMENT_SETTINGS_KEY, value: payload.data },
    update: { value: payload.data }
  });

  return NextResponse.json({ settings: settings.value });
}
