import { getAppUrl } from "@/lib/env";
import { restaurant } from "@/lib/restaurant-data";

export function renderPasswordResetEmail(token: string) {
  const resetUrl = `${getAppUrl()}/passwort-zuruecksetzen?token=${encodeURIComponent(token)}`;

  return `<!doctype html>
<html lang="de">
  <body style="font-family:Arial,sans-serif;background:#fff7ed;color:#211713;padding:24px;">
    <main style="max-width:620px;margin:auto;background:#ffffff;border-radius:24px;padding:28px;border:1px solid #ead8c9;">
      <h1 style="color:#7c2d12;">Passwort zurücksetzen</h1>
      <p>Sie haben eine Zurücksetzung Ihres Passworts für Ihr Kundenkonto bei ${restaurant.name} angefordert.</p>
      <p><a href="${resetUrl}" style="display:inline-block;background:#c2410c;color:#ffffff;padding:14px 20px;border-radius:999px;text-decoration:none;font-weight:bold;">Neues Passwort vergeben</a></p>
      <p>Der Link ist 60 Minuten gültig. Wenn Sie diese Anfrage nicht gestellt haben, können Sie diese E-Mail ignorieren.</p>
    </main>
  </body>
</html>`;
}
