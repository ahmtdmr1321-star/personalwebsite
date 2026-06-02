import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { hashPassword } from "@/lib/auth/password";
import { assertSameOrigin } from "@/lib/security/csrf";
import { rateLimit } from "@/lib/security/rate-limit";
import { registerSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  const csrf = assertSameOrigin(request);
  if (csrf) return csrf;

  const limited = rateLimit(request, "auth-register", 5, 60_000);
  if (limited) return limited;

  const payload = registerSchema.safeParse(await request.json());
  if (!payload.success) {
    return NextResponse.json({ error: "Bitte prüfen Sie Ihre Eingaben.", issues: payload.error.flatten() }, { status: 400 });
  }

  const email = payload.data.email.toLowerCase().trim();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "Für diese E-Mail-Adresse existiert bereits ein Konto." }, { status: 409 });
  }

  const user = await prisma.user.create({
    data: {
      email,
      firstName: payload.data.firstName,
      lastName: payload.data.lastName,
      name: `${payload.data.firstName} ${payload.data.lastName}`,
      phone: payload.data.phone,
      passwordHash: await hashPassword(payload.data.password)
    },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true
    }
  });

  return NextResponse.json({ user }, { status: 201 });
}
