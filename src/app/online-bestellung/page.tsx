import type { Metadata } from "next";
import { OrderingExperience } from "@/components/ordering-experience";
import { products } from "@/lib/restaurant-data";

export const metadata: Metadata = {
  title: "Online Bestellung",
  description:
    "Online bestellen bei Mira Döner und Pizzahaus in Maikammer: Warenkorb, Lieferung, Abholung, Gutscheine und sichere Zahlungsarten."
};

export default function OnlineOrderPage() {
  return (
    <>
      <section className="hero">
        <div className="container">
          <span className="eyebrow">Online Bestellung</span>
          <h1>In wenigen Schritten zu Ihrer Bestellung.</h1>
          <p className="lead">
            Wählen Sie Gerichte, passen Sie Varianten und Extras an, prüfen Sie den Warenkorb und
            entscheiden Sie zwischen Abholung, Lieferung, Online-Zahlung oder Barzahlung.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <OrderingExperience products={products} />
        </div>
      </section>
    </>
  );
}
