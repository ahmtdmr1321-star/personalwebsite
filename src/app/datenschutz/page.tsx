import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Datenschutz",
  description: "Datenschutzhinweise für die Website und Online-Bestellung von Mira Döner und Pizzahaus."
};

export default function PrivacyPage() {
  return (
    <section className="section">
      <div className="container">
        <article className="legal-card">
          <span className="eyebrow">DSGVO</span>
          <h1>Datenschutzerklärung</h1>
          <p>
            Diese Seite bildet die Struktur für eine DSGVO-konforme Datenschutzerklärung. Vor dem
            Livegang müssen alle eingesetzten Dienstleister, Zwecke, Rechtsgrundlagen und
            Aufbewahrungsfristen final geprüft und ergänzt werden.
          </p>

          <h2>Verarbeitete Daten</h2>
          <p>
            Für Bestellungen werden insbesondere Name, Kontaktdaten, Lieferadresse, bestellte
            Artikel, Zahlungsstatus und technische Protokolldaten verarbeitet.
          </p>

          <h2>Zwecke der Verarbeitung</h2>
          <p>
            Die Daten werden zur Bestellabwicklung, Zahlungsabwicklung, Kundenkommunikation,
            Betrugsprävention, gesetzlichen Aufbewahrung und Verbesserung der Website verwendet.
          </p>

          <h2>Zahlungsdienstleister</h2>
          <p>
            Für Online-Zahlungen sind Stripe und PayPal vorgesehen. Zahlungsdaten werden über die
            jeweiligen Anbieter verarbeitet; die Website speichert nur notwendige Zahlungsreferenzen
            und Statusinformationen.
          </p>

          <h2>E-Mail-Versand</h2>
          <p>
            Bestellbestätigungen, Zahlungsbestätigungen und Status-Updates werden über einen
            professionellen E-Mail-Dienst versendet. SPF, DKIM und DMARC werden für zuverlässige
            Zustellung eingerichtet.
          </p>

          <h2>Analyse und Cookies</h2>
          <p>
            Nicht notwendige Analyse- oder Marketingdienste werden nur nach Einwilligung aktiviert.
            Der Checkout bleibt auf notwendige Funktionen beschränkt.
          </p>

          <h2>Betroffenenrechte</h2>
          <p>
            Kundinnen und Kunden haben Rechte auf Auskunft, Berichtigung, Löschung, Einschränkung,
            Datenübertragbarkeit und Widerspruch im Rahmen der gesetzlichen Vorgaben.
          </p>
        </article>
      </div>
    </section>
  );
}
