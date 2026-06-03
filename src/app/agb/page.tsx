import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AGB",
  description: "Allgemeine Geschäftsbedingungen für Bestellungen bei Mira Döner und Pizzahaus."
};

export default function TermsPage() {
  return (
    <section className="section">
      <div className="container">
        <article className="legal-card">
          <span className="eyebrow">Bestellbedingungen</span>
          <h1>Allgemeine Geschäftsbedingungen</h1>
          <p>
            Diese AGB-Struktur ist als Entwurf für die technische Umsetzung vorgesehen und muss vor
            Veröffentlichung rechtlich geprüft werden.
          </p>

          <h2>1. Geltungsbereich</h2>
          <p>
            Die Bedingungen gelten für Online-Bestellungen, Abholungen und Lieferungen über diese
            Website.
          </p>

          <h2>2. Bestellung</h2>
          <p>
            Eine Bestellung wird verbindlich, sobald sie im Checkout abgesendet und vom Restaurant
            bestätigt wurde. Produktverfügbarkeit, Öffnungszeiten und Liefergebiet werden geprüft.
          </p>

          <h2>3. Preise und Zahlung</h2>
          <p>
            Alle Preise verstehen sich inklusive gesetzlicher Mehrwertsteuer. Unterstützte
            Zahlungsarten sind PayPal, Kreditkarte, Apple Pay, Google Pay und Barzahlung bei
            Lieferung oder Abholung.
          </p>

          <h2>4. Lieferung und Abholung</h2>
          <p>
            Liefergebühren, Mindestbestellwerte und geschätzte Lieferzeiten werden vor Abschluss der
            Bestellung angezeigt. Bei Abholung wird die voraussichtliche Abholzeit mitgeteilt.
          </p>

          <h2>5. Stornierung</h2>
          <p>
            Stornierungen sind nur möglich, solange die Zubereitung noch nicht begonnen hat oder das
            Restaurant einer Stornierung ausdrücklich zustimmt.
          </p>

          <h2>6. Allergene und Zusatzstoffe</h2>
          <p>
            Hinweise zu Allergenen und Zusatzstoffen werden in der Speisekarte angezeigt. Bei
            Unverträglichkeiten sollte das Restaurant vor der Bestellung kontaktiert werden.
          </p>
        </article>
      </div>
    </section>
  );
}
