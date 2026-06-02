import type { Metadata } from "next";
import Link from "next/link";
import { deliveryZones, formatPrice } from "@/lib/restaurant-data";

export const metadata: Metadata = {
  title: "Liefergebiet",
  description:
    "Liefergebiet von Mira Döner und Pizzahaus Maikammer mit Mindestbestellwerten, Liefergebühren und geschätzten Lieferzeiten."
};

export default function DeliveryAreaPage() {
  return (
    <>
      <section className="hero">
        <div className="container">
          <span className="eyebrow">Liefergebiet</span>
          <h1>Transparent bestellen: Zone, Gebühr und Mindestbestellwert vorab sehen.</h1>
          <p className="lead">
            Prüfen Sie Ihre Lieferzone vor dem Checkout. Abholung im Restaurant ist unabhängig vom
            Liefergebiet möglich.
          </p>
          <div className="hero-actions">
            <Link className="button" href="/online-bestellung">
              Lieferung testen
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container two-col">
          <div>
            <div className="card-grid">
              {deliveryZones.map((zone) => (
                <article className="info-card" key={zone.name}>
                  <span className="eyebrow">{zone.estimatedTime}</span>
                  <h2>{zone.name}</h2>
                  <p>PLZ: {zone.postalCodes.join(", ")}</p>
                  <div className="cart-total">
                    <div className="cart-total-row">
                      <span>Mindestbestellwert</span>
                      <strong>{formatPrice(zone.minimumOrder)}</strong>
                    </div>
                    <div className="cart-total-row">
                      <span>Liefergebühr</span>
                      <strong>{formatPrice(zone.deliveryFee)}</strong>
                    </div>
                    <div className="cart-total-row">
                      <span>Kostenlose Lieferung ab</span>
                      <strong>{formatPrice(zone.freeDeliveryFrom)}</strong>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <aside className="info-card">
            <h2>Adressprüfung im Checkout</h2>
            <p>
              In der finalen Version wird die Lieferfähigkeit serverseitig anhand von PLZ, Adresse
              und optional Geokoordinaten geprüft. So werden Mindestbestellwerte und Gebühren
              verlässlich angewendet.
            </p>
            <div className="map-card" aria-label="Kartenplatzhalter für Liefergebiet" />
          </aside>
        </div>
      </section>
    </>
  );
}
