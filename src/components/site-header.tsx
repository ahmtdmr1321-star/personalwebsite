import Link from "next/link";

const navItems = [
  { href: "/", label: "Startseite" },
  { href: "/speisekarte", label: "Speisekarte" },
  { href: "/online-bestellung", label: "Online Bestellung" },
  { href: "/liefergebiet", label: "Liefergebiet" },
  { href: "/ueber-uns", label: "Über uns" },
  { href: "/kontakt", label: "Kontakt" }
];

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="brand" href="/" aria-label="Mira Döner und Pizzahaus Startseite">
          <span className="brand-mark">M</span>
          <span>
            <span className="brand-title">Mira Döner</span>
            <span className="brand-subtitle">Maikammer</span>
          </span>
        </Link>

        <nav className="main-nav" aria-label="Hauptnavigation">
          {navItems.map((item) => (
            <Link href={item.href} key={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          <Link className="button secondary" href="/admin">
            Admin
          </Link>
          <Link className="button" href="/online-bestellung">
            Jetzt bestellen
          </Link>
        </div>
      </div>
    </header>
  );
}
