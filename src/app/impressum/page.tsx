import type { Metadata } from "next";
import { restaurant } from "@/lib/restaurant-data";

export const metadata: Metadata = {
  title: "Impressum",
  description: "Impressum von Mira Döner und Pizzahaus in Maikammer."
};

export default function LegalNoticePage() {
  return (
    <section className="section">
      <div className="container">
        <article className="legal-card">
          <span className="eyebrow">Rechtliches</span>
          <h1>Impressum</h1>
          <p>
            Angaben gemäß § 5 TMG und § 18 Abs. 2 MStV. Die folgenden Inhalte sind als
            Implementierungsstruktur vorgesehen und müssen vor Veröffentlichung rechtlich geprüft und
            mit den finalen Unternehmensdaten ergänzt werden.
          </p>
          <h2>Restaurant</h2>
          <p>
            {restaurant.name}
            <br />
            {restaurant.address}
            <br />
            {restaurant.postalCode} {restaurant.city}
            <br />
            {restaurant.country}
          </p>
          <h2>Kontakt</h2>
          <p>
            Telefon: {restaurant.phone}
            <br />
            E-Mail: {restaurant.email}
          </p>
          <h2>Verantwortlich für den Inhalt</h2>
          <p>Inhaber/in und vertretungsberechtigte Person bitte vor Livegang ergänzen.</p>
          <h2>Haftungshinweis</h2>
          <p>
            Trotz sorgfältiger Kontrolle übernehmen wir keine Haftung für externe Links. Für den
            Inhalt verlinkter Seiten sind ausschließlich deren Betreiber verantwortlich.
          </p>
        </article>
      </div>
    </section>
  );
}
