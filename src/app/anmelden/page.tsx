import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/auth-forms";

export const metadata: Metadata = {
  title: "Anmelden",
  description: "Melden Sie sich in Ihrem Kundenkonto bei Mira Döner und Pizzahaus an."
};

export default function LoginPage() {
  return (
    <section className="section">
      <div className="container two-col">
        <LoginForm />
        <aside className="info-card">
          <h1>Kundenkonto</h1>
          <p>Speichern Sie Adressen, sehen Sie Ihre Bestellhistorie und bestellen Sie frühere Gerichte erneut.</p>
          <div className="footer-links">
            <Link href="/registrieren">Neues Konto erstellen</Link>
            <Link href="/passwort-vergessen">Passwort vergessen?</Link>
          </div>
        </aside>
      </div>
    </section>
  );
}
