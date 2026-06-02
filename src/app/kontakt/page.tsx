import type { Metadata } from "next";
import { restaurant } from "@/lib/restaurant-data";

export const metadata: Metadata = {
  title: "Kontakt",
  description:
    "Kontakt zu Mira Döner und Pizzahaus in Maikammer: Adresse, Öffnungszeiten, Kontaktformular und Google-Maps-Informationen."
};

export default function ContactPage() {
  return (
    <>
      <section className="hero">
        <div className="container">
          <span className="eyebrow">Kontakt</span>
          <h1>Wir freuen uns auf Ihre Nachricht.</h1>
          <p className="lead">
            Besuchen Sie uns in der {restaurant.address} in {restaurant.city}, bestellen Sie online
            oder senden Sie uns Ihre Anfrage über das Kontaktformular.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container two-col">
          <div className="form-card">
            <h2>Kontaktformular</h2>
            <p>Alle Felder werden ausschließlich zur Bearbeitung Ihrer Anfrage verwendet.</p>
            <div className="field-grid">
              <div className="field">
                <label htmlFor="name">Name</label>
                <input className="input" id="name" placeholder="Ihr Name" />
              </div>
              <div className="field">
                <label htmlFor="email">E-Mail-Adresse</label>
                <input className="input" id="email" placeholder="name@example.de" type="email" />
              </div>
              <div className="field-full">
                <label htmlFor="message">Ihre Nachricht</label>
                <textarea className="textarea" id="message" placeholder="Wie können wir helfen?" />
              </div>
              <label className="field-full">
                <span>
                  <input type="checkbox" /> Ich habe die Datenschutzhinweise gelesen und bin mit der
                  Verarbeitung meiner Angaben zur Kontaktaufnahme einverstanden.
                </span>
              </label>
            </div>
            <button className="button" style={{ marginTop: 18 }}>
              Nachricht senden
            </button>
          </div>

          <aside className="info-card">
            <h2>Restaurantdaten</h2>
            <p>
              {restaurant.address}
              <br />
              {restaurant.postalCode} {restaurant.city}
              <br />
              {restaurant.country}
            </p>
            <p>
              Telefon: {restaurant.phone}
              <br />
              E-Mail: {restaurant.email}
            </p>
            <h3>Öffnungszeiten</h3>
            {restaurant.openingHours.map((item) => (
              <div className="cart-total-row" key={item.label}>
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
            <div className="map-card" aria-label="Kartenplatzhalter für Google Maps" style={{ marginTop: 20 }} />
          </aside>
        </div>
      </section>
    </>
  );
}
