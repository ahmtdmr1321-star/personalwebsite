import type { Metadata } from "next";
import { categories, deliveryZones, formatPrice, products } from "@/lib/restaurant-data";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  description:
    "Admin-Dashboard-Grundstruktur für Bestellungen, Speisekarte, Öffnungszeiten, Lieferzonen, Gutscheine und Berichte."
};

const demoOrders = [
  {
    number: "MIRA-2026-10421",
    customer: "Gastbestellung",
    type: "Lieferung",
    status: "Neu eingegangen",
    total: 28.5,
    payment: "PayPal bezahlt"
  },
  {
    number: "MIRA-2026-10422",
    customer: "Kundenkonto",
    type: "Abholung",
    status: "In Zubereitung",
    total: 17,
    payment: "Barzahlung"
  },
  {
    number: "MIRA-2026-10423",
    customer: "Gastbestellung",
    type: "Lieferung",
    status: "Unterwegs",
    total: 42,
    payment: "Kreditkarte bezahlt"
  }
];

export default function AdminPage() {
  const popularProducts = products.filter((product) => product.popular).slice(0, 5);

  return (
    <>
      <section className="hero">
        <div className="container">
          <span className="eyebrow">Admin Dashboard</span>
          <h1>Restaurantbetrieb zentral verwalten.</h1>
          <p className="lead">
            Diese Ansicht bildet die Zielstruktur für Live-Bestellungen, Speisekarte, Preise,
            Öffnungszeiten, Lieferzonen, Gutscheine und Berichte ab.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="stat-grid">
            <div className="stat-card">
              <strong>{formatPrice(487.5)}</strong>
              <span>Umsatz heute</span>
            </div>
            <div className="stat-card">
              <strong>32</strong>
              <span>Bestellungen heute</span>
            </div>
            <div className="stat-card">
              <strong>{formatPrice(15.23)}</strong>
              <span>Ø Warenkorb</span>
            </div>
            <div className="stat-card">
              <strong>6</strong>
              <span>Offene Bestellungen</span>
            </div>
          </div>

          <div className="section-header" style={{ marginTop: 34 }}>
            <div>
              <span className="eyebrow">Live-Bestellungen</span>
              <h2>Aktuelle Bestellungen</h2>
            </div>
          </div>

          <div className="admin-card">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Bestellung</th>
                  <th>Kunde</th>
                  <th>Art</th>
                  <th>Status</th>
                  <th>Zahlung</th>
                  <th>Summe</th>
                </tr>
              </thead>
              <tbody>
                {demoOrders.map((order) => (
                  <tr key={order.number}>
                    <td>{order.number}</td>
                    <td>{order.customer}</td>
                    <td>{order.type}</td>
                    <td>{order.status}</td>
                    <td>{order.payment}</td>
                    <td>{formatPrice(order.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="admin-grid" style={{ marginTop: 18 }}>
            <div className="admin-card">
              <h3>Speisekarte</h3>
              <p>
                {products.length} Produkte in {categories.length} Kategorien. Preise, Bilder,
                Varianten, Extras, Allergene und Verfügbarkeit werden hier gepflegt.
              </p>
              <div className="tag-row">
                {popularProducts.map((product) => (
                  <span className="tag" key={product.id}>
                    {product.name}
                  </span>
                ))}
              </div>
            </div>
            <div className="admin-card">
              <h3>Lieferzonen</h3>
              <p>Mindestbestellwerte, Gebühren und geschätzte Lieferzeiten.</p>
              {deliveryZones.map((zone) => (
                <div className="cart-total-row" key={zone.name}>
                  <span>{zone.name}</span>
                  <strong>{formatPrice(zone.minimumOrder)}</strong>
                </div>
              ))}
            </div>
            <div className="admin-card">
              <h3>Gutscheine & Berichte</h3>
              <p>
                Rabattcodes, Nutzungslimits, Tagesumsätze, Produktverkäufe und Zahlungsmethoden
                werden im finalen Admin-Modul ausgewertet.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
