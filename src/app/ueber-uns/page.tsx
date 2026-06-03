import type { Metadata } from "next";
import Link from "next/link";
import { restaurant } from "@/lib/restaurant-data";

export const metadata: Metadata = {
  title: "Über uns",
  description:
    "Erfahren Sie mehr über Mira Döner und Pizzahaus in Maikammer: frische Zutaten, Dönergerichte und Pizza aus dem Steinofen."
};

export default function AboutPage() {
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">Über uns</span>
            <h1>Frisch gekocht, lokal verwurzelt.</h1>
            <p className="lead">
              {restaurant.name} steht für ehrliche Lieblingsgerichte in Maikammer: saftiger Döner,
              knusprige Steinofenpizza, Pide, Lahmacun, frische Salate und schnelle Abholung.
            </p>
            <div className="hero-actions">
              <Link className="button" href="/online-bestellung">
                Jetzt bestellen
              </Link>
              <Link className="button secondary" href="/kontakt">
                Kontakt aufnehmen
              </Link>
            </div>
          </div>
          <div className="hero-card">
            <div className="hero-card-content">
              <span className="eyebrow">Unsere Küche</span>
              <h2>Warme Gastfreundschaft und klare Qualität.</h2>
              <p>
                Die neue Website macht Speisen, Öffnungszeiten, Bestellstatus und Kontakt für Gäste
                einfacher zugänglich.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container card-grid">
          <div className="info-card">
            <h3>Frische Zubereitung</h3>
            <p>
              Produkte werden nach Bestellung zubereitet. Optionen wie Soßen, Extras und Beilagen
              lassen sich im neuen Bestellfluss klar auswählen.
            </p>
          </div>
          <div className="info-card">
            <h3>Breite Speisekarte</h3>
            <p>
              Von Döner Kebab über Pizza Döner bis Pide und Lahmacun: Gäste finden ihre Favoriten
              schnell nach Kategorie.
            </p>
          </div>
          <div className="info-card">
            <h3>Für Maikammer</h3>
            <p>
              Liefergebiet, Abholung, Öffnungszeiten und Kontakt sind für lokale Kunden und mobile
              Nutzung optimiert.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
