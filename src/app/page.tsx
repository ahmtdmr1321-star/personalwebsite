import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { categories, featuredProducts, restaurant } from "@/lib/restaurant-data";

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">Heute frisch zubereitet in Maikammer</span>
            <h1>Döner, Pizza und Lieblingsgerichte einfach online bestellen.</h1>
            <p className="lead">
              Willkommen bei {restaurant.name}: frische Dönergerichte, knusprige Steinofenpizza,
              Pide, Lahmacun und Salate - optimiert für schnelle Abholung und komfortable Lieferung.
            </p>
            <div className="hero-actions">
              <Link className="button" href="/online-bestellung">
                Jetzt online bestellen
              </Link>
              <Link className="button secondary" href="/speisekarte">
                Speisekarte ansehen
              </Link>
            </div>
            <div className="status-row">
              <div className="status-pill">
                <strong>Geöffnet</strong>
                <span>Mo.-Sa. 11:00 - 22:00 Uhr</span>
              </div>
              <div className="status-pill">
                <strong>Abholung</strong>
                <span>Bestellungen bis 21:45 Uhr</span>
              </div>
              <div className="status-pill">
                <strong>Zahlung</strong>
                <span>PayPal, Karte, Apple Pay, Bar</span>
              </div>
            </div>
          </div>

          <div className="hero-card" aria-label="Appetitliche Speisen von Mira Döner und Pizzahaus">
            <div className="hero-card-content">
              <span className="eyebrow">Mira Empfehlung</span>
              <h2>Pizza Döner & Mega Döner</h2>
              <p>
                Beliebte Klassiker mit saftigem Dönerfleisch, frischem Salat, würziger Soße und
                knusprigem Teig.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Beliebte Gerichte</span>
              <h2>Schnell gewählt, frisch gemacht.</h2>
            </div>
            <Link className="button secondary" href="/online-bestellung">
              Direkt bestellen
            </Link>
          </div>
          <div className="product-grid">
            {featuredProducts.map((product) => (
              <ProductCard product={product} key={product.id} />
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container card-grid">
          <div className="info-card">
            <h3>Modernes Bestellerlebnis</h3>
            <p>
              Kategorien, Produktoptionen, Warenkorb, Gutscheine und Statusverfolgung sind auf wenige
              klare Schritte reduziert.
            </p>
          </div>
          <div className="info-card">
            <h3>Frische Speisekarte</h3>
            <p>
              {categories.length} übersichtliche Kategorien mit Döner, Steinofenpizza, Pide,
              Lahmacun, Salaten, Snacks und Getränken.
            </p>
          </div>
          <div className="info-card">
            <h3>Lokal in Maikammer</h3>
            <p>
              Adresse, Liefergebiet, Öffnungszeiten und Kontakt sind für lokale Suche und mobile
              Kunden klar sichtbar.
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container two-col">
          <div>
            <span className="eyebrow">Lieferung oder Abholung</span>
            <h2>Bestellen, bezahlen und Status live verfolgen.</h2>
            <p className="lead">
              Der neue Bestellfluss unterstützt Lieferung und Abholung, Mindestbestellwerte,
              Liefergebühren, Gutscheine sowie Online- und Barzahlung.
            </p>
            <div className="section-actions">
              <Link className="button" href="/online-bestellung">
                Bestellung starten
              </Link>
              <Link className="button ghost" href="/liefergebiet">
                Liefergebiet prüfen
              </Link>
            </div>
          </div>
          <div className="info-card">
            <h3>Öffnungszeiten</h3>
            {restaurant.openingHours.map((item) => (
              <div className="cart-total-row" key={item.label}>
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
            <p>
              Sonderöffnungszeiten und Lieferzeiten können später direkt im Admin-Dashboard gepflegt
              werden.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
