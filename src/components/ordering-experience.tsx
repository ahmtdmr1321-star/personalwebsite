"use client";

import { useMemo, useState } from "react";
import { getDishGradient } from "@/components/product-card";
import {
  coupons,
  deliveryZones,
  formatPrice,
  paymentMethods,
  type Product
} from "@/lib/restaurant-data";

type CartItem = {
  id: string;
  product: Product;
  variantId?: string;
  optionIds: string[];
  quantity: number;
};

type FulfillmentType = "pickup" | "delivery";

function getVariantPrice(product: Product, variantId?: string) {
  const variant = product.variants?.find((item) => item.id === variantId);
  return variant ? product.price + variant.price : product.price;
}

function getOptionTotal(product: Product, optionIds: string[]) {
  return optionIds.reduce((sum, optionId) => {
    const option = product.options?.find((item) => item.id === optionId);
    return sum + (option?.price ?? 0);
  }, 0);
}

function getItemUnitPrice(item: CartItem) {
  return getVariantPrice(item.product, item.variantId) + getOptionTotal(item.product, item.optionIds);
}

export function OrderingExperience({ products }: { products: Product[] }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [variantByProduct, setVariantByProduct] = useState<Record<string, string>>({});
  const [optionsByProduct, setOptionsByProduct] = useState<Record<string, string[]>>({});
  const [fulfillment, setFulfillment] = useState<FulfillmentType>("pickup");
  const [zoneName, setZoneName] = useState(deliveryZones[0]?.name ?? "");
  const [couponCode, setCouponCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState(paymentMethods[0]);
  const [submittedOrderNumber, setSubmittedOrderNumber] = useState<string | null>(null);

  const selectedZone = deliveryZones.find((zone) => zone.name === zoneName) ?? deliveryZones[0];

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + getItemUnitPrice(item) * item.quantity, 0),
    [cart]
  );
  const activeCoupon = coupons.find((coupon) => coupon.code.toLowerCase() === couponCode.trim().toLowerCase());
  const discount =
    activeCoupon && subtotal >= activeCoupon.minimumOrder ? Math.round(subtotal * activeCoupon.percent) / 100 : 0;
  const deliveryFee =
    fulfillment === "delivery" && selectedZone
      ? subtotal >= selectedZone.freeDeliveryFrom
        ? 0
        : selectedZone.deliveryFee
      : 0;
  const total = Math.max(0, subtotal - discount + deliveryFee);
  const minimumOrderMissing =
    fulfillment === "delivery" && selectedZone ? Math.max(0, selectedZone.minimumOrder - subtotal) : 0;
  const canSubmit = cart.length > 0 && minimumOrderMissing <= 0;

  function addToCart(product: Product) {
    const variantId = variantByProduct[product.id] ?? product.variants?.[0]?.id;
    const optionIds = optionsByProduct[product.id] ?? [];
    const fingerprint = `${product.id}:${variantId ?? "base"}:${optionIds.sort().join(",")}`;

    setCart((current) => {
      const existing = current.find((item) => item.id === fingerprint);
      if (existing) {
        return current.map((item) =>
          item.id === fingerprint ? { ...item, quantity: item.quantity + 1 } : item
        );
      }

      return [
        ...current,
        {
          id: fingerprint,
          product,
          variantId,
          optionIds,
          quantity: 1
        }
      ];
    });
    setSubmittedOrderNumber(null);
  }

  function updateQuantity(itemId: string, change: number) {
    setCart((current) =>
      current
        .map((item) => (item.id === itemId ? { ...item, quantity: item.quantity + change } : item))
        .filter((item) => item.quantity > 0)
    );
  }

  function toggleOption(productId: string, optionId: string) {
    setOptionsByProduct((current) => {
      const selected = current[productId] ?? [];
      return {
        ...current,
        [productId]: selected.includes(optionId)
          ? selected.filter((item) => item !== optionId)
          : [...selected, optionId]
      };
    });
  }

  function submitOrder() {
    if (!canSubmit) {
      return;
    }
    setSubmittedOrderNumber(`MIRA-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}`);
  }

  return (
    <div className="ordering-layout">
      <div>
        <div className="menu-toolbar" aria-label="Bestellkategorien">
          <a href="#beliebt">Beliebt</a>
          <a href="#alle-produkte">Alle Gerichte</a>
          <a href="#checkout">Checkout</a>
        </div>

        <section className="menu-section" id="beliebt">
          <div className="section-header">
            <div>
              <span className="eyebrow">Schnellauswahl</span>
              <h2>Gerichte auswählen und anpassen.</h2>
              <p>
                Varianten und Extras werden direkt am Produkt gewählt. Die endgültige Preisprüfung
                erfolgt später serverseitig im Checkout.
              </p>
            </div>
          </div>
        </section>

        <section className="product-grid" id="alle-produkte">
          {products.map((product) => {
            const selectedVariantId = variantByProduct[product.id] ?? product.variants?.[0]?.id;
            const selectedOptionIds = optionsByProduct[product.id] ?? [];
            const configuredPrice =
              getVariantPrice(product, selectedVariantId) + getOptionTotal(product, selectedOptionIds);

            return (
              <article className="product-card" key={product.id}>
                <div className="dish-visual" style={{ background: getDishGradient(product) }}>
                  <span className="dish-number">{product.number ?? "M"}</span>
                  <span className="dish-price">{formatPrice(configuredPrice)}</span>
                </div>
                <div className="product-body">
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>
                  <div className="tag-row">
                    {product.tags.map((tag) => (
                      <span className="tag" key={tag}>
                        {tag}
                      </span>
                    ))}
                    {product.vegetarian ? <span className="tag green">vegetarisch</span> : null}
                    {product.ageRestricted ? <span className="tag dark">ab 16</span> : null}
                  </div>

                  {product.variants?.length ? (
                    <div className="field-full" style={{ marginTop: 14 }}>
                      <label htmlFor={`${product.id}-variant`}>Größe / Variante</label>
                      <select
                        className="select"
                        id={`${product.id}-variant`}
                        value={selectedVariantId}
                        onChange={(event) =>
                          setVariantByProduct((current) => ({
                            ...current,
                            [product.id]: event.target.value
                          }))
                        }
                      >
                        {product.variants.map((variant) => (
                          <option key={variant.id} value={variant.id}>
                            {variant.name} ({formatPrice(product.price + variant.price)})
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : null}

                  {product.options?.length ? (
                    <div className="checkout-card">
                      <strong>Extras & Wünsche</strong>
                      {product.options.map((option) => (
                        <label key={option.id}>
                          <input
                            checked={selectedOptionIds.includes(option.id)}
                            onChange={() => toggleOption(product.id, option.id)}
                            type="checkbox"
                          />{" "}
                          {option.name}
                          {option.price > 0 ? ` (+${formatPrice(option.price)})` : ""}
                        </label>
                      ))}
                    </div>
                  ) : null}

                  <button className="button" onClick={() => addToCart(product)} style={{ marginTop: 16 }}>
                    In den Warenkorb
                  </button>
                </div>
              </article>
            );
          })}
        </section>

        <section className="section" id="checkout">
          <div className="form-card">
            <span className="eyebrow">Kundendaten</span>
            <h2>Lieferung oder Abholung wählen.</h2>
            <div className="checkout-card">
              <div className="radio-grid">
                <label className="radio-card">
                  <input
                    checked={fulfillment === "pickup"}
                    onChange={() => setFulfillment("pickup")}
                    type="radio"
                  />
                  Abholung im Restaurant
                </label>
                <label className="radio-card">
                  <input
                    checked={fulfillment === "delivery"}
                    onChange={() => setFulfillment("delivery")}
                    type="radio"
                  />
                  Lieferung nach Hause
                </label>
              </div>

              <div className="field-grid">
                <div className="field">
                  <label htmlFor="firstName">Vorname</label>
                  <input className="input" id="firstName" placeholder="Ihr Vorname" />
                </div>
                <div className="field">
                  <label htmlFor="lastName">Nachname</label>
                  <input className="input" id="lastName" placeholder="Ihr Nachname" />
                </div>
                <div className="field">
                  <label htmlFor="email">E-Mail-Adresse</label>
                  <input className="input" id="email" placeholder="name@example.de" type="email" />
                </div>
                <div className="field">
                  <label htmlFor="phone">Telefon</label>
                  <input className="input" id="phone" placeholder="+49 ..." type="tel" />
                </div>
                {fulfillment === "delivery" ? (
                  <>
                    <div className="field-full">
                      <label htmlFor="street">Straße und Hausnummer</label>
                      <input className="input" id="street" placeholder="Musterstraße 1" />
                    </div>
                    <div className="field">
                      <label htmlFor="zone">Lieferzone</label>
                      <select
                        className="select"
                        id="zone"
                        value={zoneName}
                        onChange={(event) => setZoneName(event.target.value)}
                      >
                        {deliveryZones.map((zone) => (
                          <option key={zone.name} value={zone.name}>
                            {zone.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="floor">Etage / Hinweis</label>
                      <input className="input" id="floor" placeholder="z. B. 2. OG" />
                    </div>
                  </>
                ) : null}
                <div className="field-full">
                  <label htmlFor="note">Hinweis zur Bestellung</label>
                  <textarea className="textarea" id="note" placeholder="Optionaler Hinweis an die Küche" />
                </div>
              </div>

              <div className="field-grid">
                <div className="field">
                  <label htmlFor="coupon">Gutschein</label>
                  <input
                    className="input"
                    id="coupon"
                    onChange={(event) => setCouponCode(event.target.value)}
                    placeholder="z. B. MIRA10"
                    value={couponCode}
                  />
                </div>
                <div className="field">
                  <label htmlFor="payment">Zahlungsart</label>
                  <select
                    className="select"
                    id="payment"
                    value={paymentMethod}
                    onChange={(event) => setPaymentMethod(event.target.value)}
                  >
                    {paymentMethods.map((method) => (
                      <option key={method}>{method}</option>
                    ))}
                  </select>
                </div>
              </div>

              {activeCoupon && subtotal < activeCoupon.minimumOrder ? (
                <p>
                  Der Gutschein {activeCoupon.code} gilt ab {formatPrice(activeCoupon.minimumOrder)}
                  Bestellwert.
                </p>
              ) : null}
            </div>
          </div>

          {submittedOrderNumber ? (
            <div className="form-card" style={{ marginTop: 18 }}>
              <span className="eyebrow">Bestellstatus</span>
              <h2>Bestellung {submittedOrderNumber}</h2>
              <p>
                Dies ist ein Frontend-MVP. In der finalen Version werden Statusänderungen über das
                Admin-Dashboard und automatische E-Mails aktualisiert.
              </p>
              <div className="timeline">
                {[
                  "Bestellung eingegangen",
                  "Zahlung / Barzahlung erfasst",
                  "Restaurant benachrichtigt",
                  "In Zubereitung",
                  fulfillment === "delivery" ? "Unterwegs" : "Bereit zur Abholung"
                ].map((step) => (
                  <div className="timeline-step" key={step}>
                    <span className="timeline-dot" />
                    <strong>{step}</strong>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </section>
      </div>

      <aside className="cart-panel" aria-label="Warenkorb und Bestellzusammenfassung">
        <span className="eyebrow">Warenkorb</span>
        <h2>Ihre Bestellung</h2>
        {cart.length === 0 ? (
          <p>Ihr Warenkorb ist leer. Wählen Sie ein Gericht aus der Speisekarte.</p>
        ) : (
          <>
            {cart.map((item) => {
              const variant = item.product.variants?.find((entry) => entry.id === item.variantId);
              const selectedOptions =
                item.product.options?.filter((option) => item.optionIds.includes(option.id)) ?? [];

              return (
                <div className="cart-line" key={item.id}>
                  <div>
                    <strong>{item.product.name}</strong>
                    <p style={{ margin: "4px 0" }}>
                      {variant ? `${variant.name} · ` : ""}
                      {selectedOptions.length
                        ? selectedOptions.map((option) => option.name).join(", ")
                        : "Standard"}
                    </p>
                    <div className="quantity-row">
                      <button onClick={() => updateQuantity(item.id, -1)} aria-label="Menge reduzieren">
                        -
                      </button>
                      <strong>{item.quantity}</strong>
                      <button onClick={() => updateQuantity(item.id, 1)} aria-label="Menge erhöhen">
                        +
                      </button>
                    </div>
                  </div>
                  <strong>{formatPrice(getItemUnitPrice(item) * item.quantity)}</strong>
                </div>
              );
            })}
          </>
        )}

        <div className="cart-total">
          <div className="cart-total-row">
            <span>Zwischensumme</span>
            <strong>{formatPrice(subtotal)}</strong>
          </div>
          <div className="cart-total-row">
            <span>Rabatt</span>
            <strong>-{formatPrice(discount)}</strong>
          </div>
          <div className="cart-total-row">
            <span>Liefergebühr</span>
            <strong>{formatPrice(deliveryFee)}</strong>
          </div>
          <div className="cart-total-row strong">
            <span>Gesamt</span>
            <span>{formatPrice(total)}</span>
          </div>
          {minimumOrderMissing > 0 ? (
            <p>
              Für {selectedZone?.name} fehlen noch {formatPrice(minimumOrderMissing)} bis zum
              Mindestbestellwert.
            </p>
          ) : null}
          <p>
            Gewählte Zahlungsart: <strong>{paymentMethod}</strong>
          </p>
          <button className="button" disabled={!canSubmit} onClick={submitOrder}>
            Bestellung prüfen und absenden
          </button>
          {!canSubmit ? <p>Bitte fügen Sie Produkte hinzu und beachten Sie den Mindestbestellwert.</p> : null}
        </div>
      </aside>
    </div>
  );
}
