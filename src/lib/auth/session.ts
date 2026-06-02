import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth/options";

export function getCurrentSession() {
  return getServerSession(authOptions);
}

export async function requireUser() {
  const session = await getCurrentSession();
  if (!session?.user?.id) {
    return {
      session: null,
      response: NextResponse.json({ error: "Bitte melden Sie sich an." }, { status: 401 })
    };
  }

  return { session, response: null };
}

export async function requireAdmin() {
  const { session, response } = await requireUser();
  if (response || !session) {
    return { session: null, response };
  }

  if (!["ADMIN", "STAFF"].includes(session.user.role)) {
    return {
      session: null,
      response: NextResponse.json({ error: "Keine Berechtigung für diese Aktion." }, { status: 403 })
    };
  }

  return { session, response: null };
}
