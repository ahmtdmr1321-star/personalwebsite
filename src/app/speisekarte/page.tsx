import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { categories, getProductsByCategory } from "@/lib/restaurant-data";

export const metadata: Metadata = {
  title: "Speisekarte",
  description:
    "Speisekarte von Mira Döner und Pizzahaus in Maikammer: Döner, Pizza, Pide, Lahmacun, Salate, Snacks und Getränke."
};

export default function MenuPage() {
  return (
    <>
      <section className="hero">
        <div className="container">
          <span className="eyebrow">Speisekarte</span>
          <h1>Frisch, übersichtlich und schnell bestellbar.</h1>
          <p className="lead">
            Wählen Sie aus Dönergerichten, Steinofenpizza, Pide, Lahmacun, Salaten, Snacks und
            Getränken. Alle Preise verstehen sich inklusive gesetzlicher Mehrwertsteuer.
          </p>
          <div className="hero-actions">
            <Link className="button" href="/online-bestellung">
              Online bestellen
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <nav className="menu-toolbar" aria-label="Speisekarten-Kategorien">
            {categories.map((category) => (
              <a href={`#${category.id}`} key={category.id}>
                {category.name}
              </a>
            ))}
          </nav>

          {categories.map((category) => {
            const categoryProducts = getProductsByCategory(category.id);

            return (
              <section className="menu-section" id={category.id} key={category.id}>
                <div className="section-header">
                  <div>
                    <span className="eyebrow">{categoryProducts.length} Gerichte</span>
                    <h2>{category.name}</h2>
                    <p>{category.description}</p>
                  </div>
                </div>
                <div className="product-grid">
                  {categoryProducts.map((product) => (
                    <ProductCard product={product} key={product.id} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </section>
    </>
  );
}
