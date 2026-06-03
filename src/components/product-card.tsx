import { formatPrice, type Product } from "@/lib/restaurant-data";

const gradientMap: Record<string, string> = {
  "from-orange-500 to-red-700": "linear-gradient(135deg, #f97316, #b91c1c)",
  "from-amber-500 to-orange-700": "linear-gradient(135deg, #f59e0b, #c2410c)",
  "from-red-500 to-stone-900": "linear-gradient(135deg, #ef4444, #1c1917)",
  "from-yellow-500 to-red-600": "linear-gradient(135deg, #eab308, #dc2626)",
  "from-stone-700 to-orange-600": "linear-gradient(135deg, #44403c, #ea580c)",
  "from-lime-600 to-emerald-800": "linear-gradient(135deg, #65a30d, #065f46)",
  "from-red-600 to-yellow-500": "linear-gradient(135deg, #dc2626, #eab308)",
  "from-red-700 to-orange-500": "linear-gradient(135deg, #b91c1c, #f97316)",
  "from-sky-700 to-stone-800": "linear-gradient(135deg, #0369a1, #292524)",
  "from-orange-600 to-red-900": "linear-gradient(135deg, #ea580c, #7f1d1d)",
  "from-green-600 to-yellow-500": "linear-gradient(135deg, #16a34a, #eab308)",
  "from-red-800 to-amber-600": "linear-gradient(135deg, #991b1b, #d97706)",
  "from-yellow-600 to-orange-700": "linear-gradient(135deg, #ca8a04, #c2410c)",
  "from-orange-600 to-stone-800": "linear-gradient(135deg, #ea580c, #292524)",
  "from-amber-600 to-red-700": "linear-gradient(135deg, #d97706, #b91c1c)",
  "from-yellow-500 to-orange-600": "linear-gradient(135deg, #eab308, #ea580c)",
  "from-yellow-400 to-orange-500": "linear-gradient(135deg, #facc15, #f97316)",
  "from-green-700 to-lime-600": "linear-gradient(135deg, #15803d, #65a30d)",
  "from-emerald-700 to-orange-500": "linear-gradient(135deg, #047857, #f97316)",
  "from-green-600 to-red-500": "linear-gradient(135deg, #16a34a, #ef4444)",
  "from-red-800 to-stone-950": "linear-gradient(135deg, #991b1b, #0c0a09)",
  "from-slate-100 to-sky-400": "linear-gradient(135deg, #f1f5f9, #38bdf8)",
  "from-yellow-700 to-stone-900": "linear-gradient(135deg, #a16207, #1c1917)"
};

export function getDishGradient(product: Product) {
  return gradientMap[product.imageGradient] ?? "linear-gradient(135deg, #c2410c, #1f130f)";
}

export function ProductCard({ product }: { product: Product }) {
  const hasDetails = Boolean(product.allergens?.length || product.additives?.length);

  return (
    <article className="product-card">
      <div className="dish-visual" style={{ background: getDishGradient(product) }}>
        <span className="dish-number">{product.number ?? "M"}</span>
        <span className="dish-price">ab {formatPrice(product.price)}</span>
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
        {hasDetails ? (
          <div className="product-meta">
            {product.allergens?.length ? <span>Allergene: {product.allergens.join(", ")}</span> : null}
            {product.allergens?.length && product.additives?.length ? <br /> : null}
            {product.additives?.length ? <span>Zusatzstoffe: {product.additives.join(", ")}</span> : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}
