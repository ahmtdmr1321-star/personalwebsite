import Link from "next/link";
import { paymentMethods, restaurant } from "@/lib/restaurant-data";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <div className="brand">
            <span className="brand-mark">M</span>
            <span>
              <span className="brand-title">{restaurant.name}</span>
              <span className="brand-subtitle">{restaurant.city}</span>
            </span>
          </div>
          <p>
            Frische Dönergerichte, Steinofenpizza, Pide, Lahmacun und Salate -
            vorbereitet für Abholung und Lieferung in Maikammer.
          </p>
        </div>

        <div>
          <h3>Bestellen</h3>
          <div className="footer-links">
            <Link href="/speisekarte">Speisekarte</Link>
            <Link href="/online-bestellung">Online Bestellung</Link>
            <Link href="/liefergebiet">Liefergebiet</Link>
            <Link href="/kontakt">Kontakt</Link>
          </div>
        </div>

        <div>
          <h3>Kontakt</h3>
          <div className="footer-links">
            <span>{restaurant.address}</span>
            <span>
              {restaurant.postalCode} {restaurant.city}
            </span>
            <span>{restaurant.phone}</span>
            <span>{restaurant.email}</span>
          </div>
        </div>

        <div>
          <h3>Zahlarten</h3>
          <div className="footer-links">
            {paymentMethods.map((method) => (
              <span key={method}>{method}</span>
            ))}
          </div>
        </div>
      </div>
      <div className="container copyright">
        <span>© {new Date().getFullYear()} {restaurant.name}. Alle Rechte vorbehalten.</span>
        <span style={{ float: "right" }}>
          <Link href="/impressum">Impressum</Link> · <Link href="/datenschutz">Datenschutz</Link> ·{" "}
          <Link href="/agb">AGB</Link>
        </span>
      </div>
    </footer>
  );
}
