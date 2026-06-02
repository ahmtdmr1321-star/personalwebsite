# Mira Döner und Pizzahaus Maikammer - Relaunch-Konzept

## 1. Ausgangsanalyse der bestehenden Website

Analysierte Seiten:

- `https://www.miradoenerpizza.de/menue`
- `https://www.miradoenerpizza.de/kontakt`

Aktueller Stand:

- Restaurant: **Mira Döner und Pizzahaus - Maikammer**
- Adresse: **Sankt-Martiner-Straße 6, 67487 Maikammer, Deutschland**
- Öffnungszeiten:
  - Montag bis Samstag: 11:00 - 22:00 Uhr
  - Sonntag: 12:00 - 22:00 Uhr
  - Abholung bis 21:45 Uhr
- Bestehende Kernfunktionen:
  - Online-Speisekarte
  - Bestell-/Abholhinweis
  - Kontaktformular
  - Öffnungszeiten
- Speisekartenkategorien:
  - Döner Soße
  - Döner Gerichte
  - Snacks
  - Pizza Steinofen
  - Pide
  - Lahmacun
  - Beilagen
  - Burger
  - Schnitzel
  - Salate
  - Alkoholfreie Getränke
  - Alkoholische Getränke

Verbesserungspotenziale:

- Modernere Markenwirkung mit eigener Restaurant-Identität statt generischer Bestellseite.
- Mobile-first Navigation mit direktem CTA: "Jetzt bestellen".
- Kürzerer Bestellprozess mit persistentem Warenkorb.
- Bessere Produktdarstellung mit Bildern, Allergenen, Zusatzstoffen, Größen, Extras und Varianten.
- Liefergebiet, Mindestbestellwert und Liefergebühren sind nicht klar sichtbar.
- Keine erkennbare Kundenkonto-Funktion, Bestellhistorie oder Statusverfolgung.
- Kein sichtbares Admin-Konzept für Menü-, Preis-, Öffnungszeiten- und Bestellverwaltung.
- SEO-Potenzial für lokale Suchanfragen wie "Döner Maikammer", "Pizza Maikammer", "Essen bestellen Maikammer".
- Rechtliche Seiten müssen vollständig, DSGVO-konform und aktuell sein.

## 2. Zielbild

Die neue Website soll wie eine professionelle Food-Delivery-Plattform wirken, aber auf den Betrieb eines einzelnen Restaurants optimiert sein:

- Schnelle, moderne Restaurant-Website.
- Vollständige deutsche Benutzeroberfläche.
- Bestellstrecke für Lieferung und Abholung.
- Zahlungen per PayPal, Stripe, Kreditkarte, Apple Pay, Google Pay und Barzahlung.
- Kundenkonten mit gespeicherten Adressen und Wiederbestellung.
- Admin-Dashboard für Restaurantbetrieb.
- Automatisierte E-Mail-Kommunikation.
- DSGVO-konforme Datenspeicherung, Analyse und Marketing-Integration.
- Lokale SEO-Optimierung für Maikammer und Umgebung.

## 3. Empfohlener Technology Stack

### Frontend

**Next.js mit TypeScript und App Router**

Begründung:

- Sehr gute Performance durch Server Components, Static Rendering und Edge-Caching.
- SEO-stark für lokale Restaurantseiten.
- Gemeinsame Codebasis für Website, Online-Bestellung und Admin.
- Gute Integration mit Stripe, Auth, E-Mail und Datenbank.

**Tailwind CSS + shadcn/ui**

Begründung:

- Schnelle Entwicklung eines modernen, responsiven Designs.
- Wiederverwendbare UI-Komponenten.
- Saubere Umsetzung von Mobile-first Layouts.

**TanStack Query oder Server Actions**

Begründung:

- Effizientes Laden und Aktualisieren von Bestelldaten.
- Geeignet für Warenkorb, Bestellstatus und Admin-Ansichten.

### Backend

**Next.js API Routes / Server Actions für Kernfunktionen**

Begründung:

- Geringere Komplexität für ein einzelnes Restaurant.
- Ein Deployment für Frontend und Backend.
- Gute Performance bei geringer bis mittlerer Last.

**Optional: separates NestJS Backend bei späterer Skalierung**

Sinnvoll, falls mehrere Filialen, eigene Fahrer-App oder komplexe Integrationen folgen.

### Datenbank

**PostgreSQL**

Begründung:

- Stabil, transaktionssicher und ideal für Bestellungen, Zahlungen, Kundenkonten und Reports.
- Gute Unterstützung für relationale Daten, JSON-Felder für flexible Produktoptionen und Geodaten-Erweiterungen.

**Prisma ORM**

Begründung:

- Typsicheres Datenmodell.
- Gute Migrationen.
- Schnelle Entwicklung für Admin- und Bestelllogik.

### Authentifizierung

**Auth.js / NextAuth mit Credentials, E-Mail-Login und optional OAuth**

Begründung:

- Kundenkonten, Passwort-Reset und Admin-Rollen.
- Erweiterbar für Google Login.
- Saubere Rollenverwaltung.

### Payment

**Stripe + PayPal**

Begründung:

- Stripe deckt Kreditkarte, Apple Pay, Google Pay und weitere Zahlungsmethoden ab.
- PayPal bleibt in Deutschland für Restaurantbestellungen sehr relevant.
- Beide unterstützen Webhooks für sichere Zahlungsbestätigung.

### E-Mail

**Managed Transactional Email Provider mit EU-Datenschutzfokus, z. B. Brevo, Postmark oder Mailgun EU**

Begründung:

- Bessere Zustellbarkeit als ein selbst betriebener Mailserver.
- SMTP und API-Versand verfügbar.
- DKIM, SPF und DMARC werden unterstützt.
- HTML-Templates, Bounce-Handling und Zustellreports.

Ein komplett selbst betriebener Mailserver ist für Restaurant-E-Commerce nicht empfehlenswert, da IP-Reputation, Spamfilter, DKIM-Rotation, Bounce-Handling und Blacklist-Monitoring dauerhaft betrieben werden müssen.

### Hosting

Empfohlen:

- **Vercel** für Next.js Frontend und API.
- **Neon, Supabase oder managed PostgreSQL** für Datenbank.
- **Uploadcare, Cloudinary oder S3-kompatibler Speicher** für Produktbilder.
- **Upstash Redis** für Rate Limits, Warenkorb-Sessions und kurzlebige Statusdaten.

Alternative Komplettlösung:

- Hetzner Cloud in Deutschland mit Docker, PostgreSQL, Redis und Reverse Proxy.
- Mehr Betriebsaufwand, aber hohe Kontrolle und deutsche Infrastruktur.

## 4. Komplette Projektarchitektur

```mermaid
flowchart LR
  Kunde[Kunde] --> Web[Next.js Website]
  Web --> Cart[Warenkorb und Checkout]
  Web --> Auth[Kundenkonto]
  Web --> CMS[Admin Dashboard]

  Cart --> API[Backend API / Server Actions]
  Auth --> API
  CMS --> API

  API --> DB[(PostgreSQL)]
  API --> Redis[(Redis Cache / Rate Limit)]
  API --> Stripe[Stripe]
  API --> PayPal[PayPal]
  API --> Mail[E-Mail Provider SMTP/API]
  API --> Storage[Bildspeicher]

  Stripe --> Webhooks[Payment Webhooks]
  PayPal --> Webhooks
  Webhooks --> API

  API --> Restaurant[Restaurant Benachrichtigung]
  API --> CustomerMail[Kunden-E-Mails]
```

Hauptmodule:

- **Public Website**
  - Startseite
  - Speisekarte
  - Über Uns
  - Liefergebiet
  - Kontakt
  - Impressum
  - Datenschutz
  - AGB
- **Ordering App**
  - Kategorien
  - Produktdetails
  - Varianten und Extras
  - Warenkorb
  - Lieferung/Abholung
  - Checkout
  - Bezahlung
  - Bestellstatus
- **Customer Account**
  - Registrierung
  - Login
  - Passwort zurücksetzen
  - Adressbuch
  - Bestellhistorie
  - Wiederbestellung
- **Admin Dashboard**
  - Bestellungen
  - Speisekarte
  - Kategorien
  - Preise
  - Öffnungszeiten
  - Lieferzonen
  - Gutscheine
  - Auswertungen
  - Inhalte und SEO
- **Operations**
  - E-Mail-Automation
  - Payment Webhooks
  - Audit Logs
  - Monitoring
  - Backups

## 5. Seitenstruktur und UX-Konzept

### 5.1 Startseite

Ziele:

- Vertrauen schaffen.
- Appetit erzeugen.
- Sofortige Bestellung ermöglichen.

Inhalte:

- Hero-Bereich mit hochwertigem Food-Bild, kurzer Markenbotschaft und CTA "Jetzt bestellen".
- Direkt sichtbare Statusanzeige:
  - "Heute geöffnet"
  - Abholung möglich
  - Lieferung möglich, falls aktiv
  - nächster verfügbarer Bestellslot
- Beliebte Produkte:
  - Döner Kebab
  - Pizza Margherita
  - Yufka Döner
  - Döner Teller
- Vorteile:
  - Frisch zubereitet
  - Steinofenpizza
  - Schnelle Abholung
  - Sichere Online-Zahlung
- Google Maps Vorschau.
- Bewertungen und Social Proof.
- Footer mit rechtlichen Links.

### 5.2 Speisekarte / Menü

UX:

- Sticky Kategorienavigation.
- Suche nach Produktnamen.
- Filter:
  - vegetarisch
  - scharf
  - beliebt
  - alkoholfrei
  - alkoholisch
- Produktkarten mit:
  - Name
  - Beschreibung
  - Preis ab
  - Bild
  - Allergene/Zusatzstoffe
  - Button "Auswählen"

### 5.3 Online Bestellung

UX:

- Warenkorb bleibt auf Desktop rechts sichtbar.
- Auf Mobile als Sticky Bottom Bar mit Summe und Button "Warenkorb".
- Checkout in wenigen Schritten:
  1. Produkte wählen
  2. Lieferung oder Abholung wählen
  3. Adresse und Kontaktdaten
  4. Zahlung
  5. Zusammenfassung und Bestellung absenden

### 5.4 Kontakt

Inhalte:

- Adresse
- Öffnungszeiten
- Telefon
- Kontaktformular
- Google Maps
- Hinweis zu Bestellfragen
- DSGVO-konforme Einwilligung für Kontaktformular

### 5.5 Über Uns

Inhalte:

- Kurze Restaurantgeschichte.
- Fokus auf frische Zutaten, Döner, Steinofenpizza und lokale Verbundenheit mit Maikammer.
- Team-/Küchenbilder.
- CTA zur Bestellung.

### 5.6 Liefergebiet

Inhalte:

- Karte mit Lieferzonen.
- Mindestbestellwert je Zone.
- Liefergebühr je Zone.
- Geschätzte Lieferzeit.
- PLZ-/Adresseingabe zur Prüfung.

### 5.7 Rechtliche Seiten

- Impressum
- Datenschutz
- AGB

Hinweis: Diese Inhalte sollten durch eine rechtlich qualifizierte Stelle geprüft werden, insbesondere wegen Zahlungsabwicklung, Kundenkonten, Newsletter/Tracking, Allergenen, Alkohol und Lieferbedingungen.

## 6. Empfohlene Folder-Struktur

```text
src/
  app/
    (public)/
      page.tsx
      speisekarte/
        page.tsx
      online-bestellung/
        page.tsx
      kontakt/
        page.tsx
      ueber-uns/
        page.tsx
      liefergebiet/
        page.tsx
      impressum/
        page.tsx
      datenschutz/
        page.tsx
      agb/
        page.tsx
    (account)/
      konto/
        page.tsx
      anmelden/
        page.tsx
      registrieren/
        page.tsx
      passwort-vergessen/
        page.tsx
    (admin)/
      admin/
        page.tsx
      admin/bestellungen/
        page.tsx
      admin/speisekarte/
        page.tsx
      admin/kategorien/
        page.tsx
      admin/lieferzonen/
        page.tsx
      admin/gutscheine/
        page.tsx
      admin/berichte/
        page.tsx
      admin/einstellungen/
        page.tsx
    api/
      auth/
      orders/
      payments/
      webhooks/
      emails/
  components/
    public/
    menu/
    cart/
    checkout/
    account/
    admin/
    emails/
    ui/
  config/
    restaurant.ts
    seo.ts
    payments.ts
  lib/
    auth/
    db/
    email/
    payments/
    pricing/
    delivery/
    validation/
    security/
  server/
    actions/
    services/
    repositories/
  styles/
  types/
  utils/
prisma/
  schema.prisma
  migrations/
  seed.ts
public/
  images/
    dishes/
    brand/
docs/
  mira-restaurant-rebuild-konzept.md
```

## 7. Datenbankschema

Das folgende Schema beschreibt die Kernentitäten. In Prisma kann es direkt als Grundlage dienen.

```prisma
model User {
  id              String        @id @default(cuid())
  email           String        @unique
  passwordHash    String?
  firstName       String?
  lastName        String?
  phone           String?
  role            UserRole      @default(CUSTOMER)
  emailVerifiedAt DateTime?
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt
  addresses       Address[]
  orders          Order[]
  sessions        Session[]
}

enum UserRole {
  CUSTOMER
  STAFF
  ADMIN
}

model Address {
  id          String   @id @default(cuid())
  userId      String?
  user        User?    @relation(fields: [userId], references: [id])
  label       String?
  firstName   String
  lastName    String
  company     String?
  street      String
  houseNumber String
  postalCode  String
  city        String
  floor       String?
  note        String?
  latitude    Decimal?
  longitude   Decimal?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model Category {
  id          String     @id @default(cuid())
  name        String
  slug        String     @unique
  description String?
  sortOrder   Int        @default(0)
  isActive    Boolean    @default(true)
  products    Product[]
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt
}

model Product {
  id             String           @id @default(cuid())
  categoryId     String
  category       Category         @relation(fields: [categoryId], references: [id])
  sku            String?          @unique
  number         String?
  name           String
  slug           String           @unique
  description    String?
  imageUrl       String?
  basePriceCents Int
  taxRate        Decimal          @default(7.00)
  isActive       Boolean          @default(true)
  isPopular      Boolean          @default(false)
  isVegetarian   Boolean          @default(false)
  isSpicy        Boolean          @default(false)
  ageRestricted  Boolean          @default(false)
  allergens      ProductAllergen[]
  additives      ProductAdditive[]
  variants       ProductVariant[]
  optionGroups   ProductOptionGroup[]
  createdAt      DateTime         @default(now())
  updatedAt      DateTime         @updatedAt
}

model ProductVariant {
  id             String   @id @default(cuid())
  productId      String
  product        Product  @relation(fields: [productId], references: [id])
  name           String
  priceCents     Int
  sortOrder      Int      @default(0)
  isDefault      Boolean  @default(false)
}

model ProductOptionGroup {
  id          String          @id @default(cuid())
  productId   String
  product     Product         @relation(fields: [productId], references: [id])
  name        String
  minSelect   Int             @default(0)
  maxSelect   Int             @default(1)
  required    Boolean         @default(false)
  sortOrder   Int             @default(0)
  options     ProductOption[]
}

model ProductOption {
  id             String             @id @default(cuid())
  optionGroupId  String
  optionGroup    ProductOptionGroup @relation(fields: [optionGroupId], references: [id])
  name           String
  priceCents     Int                @default(0)
  sortOrder      Int                @default(0)
  isActive       Boolean            @default(true)
}

model Allergen {
  id       String            @id @default(cuid())
  code     String            @unique
  name     String
  products ProductAllergen[]
}

model Additive {
  id       String            @id @default(cuid())
  code     String            @unique
  name     String
  products ProductAdditive[]
}

model ProductAllergen {
  productId  String
  allergenId String
  product    Product  @relation(fields: [productId], references: [id])
  allergen   Allergen @relation(fields: [allergenId], references: [id])

  @@id([productId, allergenId])
}

model ProductAdditive {
  productId  String
  additiveId String
  product    Product  @relation(fields: [productId], references: [id])
  additive   Additive @relation(fields: [additiveId], references: [id])

  @@id([productId, additiveId])
}

model DeliveryZone {
  id                    String   @id @default(cuid())
  name                  String
  postalCodes           String[]
  minimumOrderCents     Int
  deliveryFeeCents      Int
  freeDeliveryFromCents Int?
  estimatedMinutesMin   Int
  estimatedMinutesMax   Int
  isActive              Boolean  @default(true)
  createdAt             DateTime @default(now())
  updatedAt             DateTime @updatedAt
}

model OpeningHour {
  id        String  @id @default(cuid())
  weekday   Int
  opensAt   String
  closesAt  String
  orderCutoffMinutes Int @default(15)
  isClosed  Boolean @default(false)
}

model SpecialOpeningHour {
  id       String   @id @default(cuid())
  date     DateTime
  opensAt  String?
  closesAt String?
  isClosed Boolean  @default(false)
  note     String?
}

model Coupon {
  id                    String       @id @default(cuid())
  code                  String       @unique
  description           String?
  discountType          DiscountType
  discountValue         Int
  minimumOrderCents     Int          @default(0)
  maxDiscountCents      Int?
  validFrom             DateTime?
  validUntil            DateTime?
  usageLimit            Int?
  usageLimitPerCustomer Int?
  isActive              Boolean      @default(true)
  orders                Order[]
  createdAt             DateTime     @default(now())
  updatedAt             DateTime     @updatedAt
}

enum DiscountType {
  PERCENT
  FIXED_AMOUNT
  FREE_DELIVERY
}

model Order {
  id                    String        @id @default(cuid())
  orderNumber           String        @unique
  userId                String?
  user                  User?         @relation(fields: [userId], references: [id])
  status                OrderStatus   @default(RECEIVED)
  fulfillmentType       FulfillmentType
  paymentStatus         PaymentStatus @default(PENDING)
  paymentMethod         PaymentMethod
  customerEmail         String
  customerPhone         String
  customerFirstName     String
  customerLastName      String
  deliveryAddressId     String?
  deliveryAddress       Address?      @relation(fields: [deliveryAddressId], references: [id])
  deliveryZoneId        String?
  subtotalCents         Int
  discountCents         Int           @default(0)
  deliveryFeeCents      Int           @default(0)
  totalCents            Int
  taxCents              Int
  couponId              String?
  coupon                Coupon?       @relation(fields: [couponId], references: [id])
  customerNote          String?
  requestedTime         DateTime?
  acceptedAt            DateTime?
  readyAt               DateTime?
  deliveredAt           DateTime?
  cancelledAt           DateTime?
  createdAt             DateTime      @default(now())
  updatedAt             DateTime      @updatedAt
  items                 OrderItem[]
  payments              Payment[]
  statusEvents          OrderStatusEvent[]
}

enum OrderStatus {
  RECEIVED
  CONFIRMED
  IN_PREPARATION
  READY_FOR_PICKUP
  OUT_FOR_DELIVERY
  DELIVERED
  COMPLETED
  CANCELLED
  REFUNDED
}

enum FulfillmentType {
  PICKUP
  DELIVERY
}

enum PaymentStatus {
  PENDING
  AUTHORIZED
  PAID
  FAILED
  REFUNDED
  CASH_ON_DELIVERY
}

enum PaymentMethod {
  STRIPE_CARD
  STRIPE_APPLE_PAY
  STRIPE_GOOGLE_PAY
  PAYPAL
  CASH
}

model OrderItem {
  id                String   @id @default(cuid())
  orderId           String
  order             Order    @relation(fields: [orderId], references: [id])
  productId         String?
  productName       String
  variantName       String?
  quantity          Int
  unitPriceCents    Int
  totalPriceCents   Int
  selectedOptions   Json
  note              String?
}

model Payment {
  id                    String        @id @default(cuid())
  orderId               String
  order                 Order         @relation(fields: [orderId], references: [id])
  provider              String
  providerPaymentId     String?
  amountCents           Int
  currency              String        @default("EUR")
  status                PaymentStatus
  rawProviderPayload    Json?
  createdAt             DateTime      @default(now())
  updatedAt             DateTime      @updatedAt
}

model OrderStatusEvent {
  id        String      @id @default(cuid())
  orderId   String
  order     Order       @relation(fields: [orderId], references: [id])
  status    OrderStatus
  message   String?
  createdBy String?
  createdAt DateTime    @default(now())
}

model Session {
  id           String   @id @default(cuid())
  userId       String
  user         User     @relation(fields: [userId], references: [id])
  sessionToken String   @unique
  expiresAt    DateTime
}

model AuditLog {
  id        String   @id @default(cuid())
  actorId   String?
  action    String
  entity    String
  entityId  String?
  metadata  Json?
  createdAt DateTime @default(now())
}
```

## 8. API-Architektur

### Public API

| Methode | Pfad | Zweck |
| --- | --- | --- |
| `GET` | `/api/menu/categories` | Aktive Kategorien laden |
| `GET` | `/api/menu/products` | Produkte mit Varianten und Optionen laden |
| `GET` | `/api/restaurant/opening-hours` | Öffnungszeiten und Sonderöffnungszeiten |
| `POST` | `/api/delivery/check-address` | Lieferfähigkeit, Mindestbestellwert und Liefergebühr prüfen |
| `POST` | `/api/contact` | Kontaktformular senden |

### Warenkorb und Checkout

| Methode | Pfad | Zweck |
| --- | --- | --- |
| `POST` | `/api/cart/validate` | Warenkorb, Preise, Verfügbarkeit und Optionen serverseitig prüfen |
| `POST` | `/api/coupons/validate` | Gutscheincode prüfen |
| `POST` | `/api/orders/preview` | Zusammenfassung inklusive Steuer, Rabatt und Liefergebühr erzeugen |
| `POST` | `/api/orders` | Bestellung anlegen |
| `GET` | `/api/orders/:orderNumber/status` | Bestellstatus anzeigen |

### Payments

| Methode | Pfad | Zweck |
| --- | --- | --- |
| `POST` | `/api/payments/stripe/create-intent` | Stripe Payment Intent erstellen |
| `POST` | `/api/payments/paypal/create-order` | PayPal Order erstellen |
| `POST` | `/api/payments/paypal/capture` | PayPal Zahlung abschließen |
| `POST` | `/api/webhooks/stripe` | Stripe Webhooks validieren |
| `POST` | `/api/webhooks/paypal` | PayPal Webhooks validieren |

### Kundenkonto

| Methode | Pfad | Zweck |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Registrierung |
| `POST` | `/api/auth/login` | Login |
| `POST` | `/api/auth/password-reset/request` | Passwort-Reset anfordern |
| `POST` | `/api/auth/password-reset/confirm` | Neues Passwort setzen |
| `GET` | `/api/account/orders` | Bestellhistorie |
| `POST` | `/api/account/reorder/:orderId` | Frühere Bestellung erneut in den Warenkorb legen |
| `GET` | `/api/account/addresses` | Adressen laden |
| `POST` | `/api/account/addresses` | Adresse speichern |
| `PATCH` | `/api/account/addresses/:id` | Adresse bearbeiten |
| `DELETE` | `/api/account/addresses/:id` | Adresse löschen |

### Admin API

| Methode | Pfad | Zweck |
| --- | --- | --- |
| `GET` | `/api/admin/orders` | Bestellungen filtern und laden |
| `PATCH` | `/api/admin/orders/:id/status` | Bestellstatus ändern |
| `POST` | `/api/admin/products` | Produkt anlegen |
| `PATCH` | `/api/admin/products/:id` | Produkt bearbeiten |
| `DELETE` | `/api/admin/products/:id` | Produkt deaktivieren |
| `POST` | `/api/admin/categories` | Kategorie anlegen |
| `PATCH` | `/api/admin/categories/:id` | Kategorie bearbeiten |
| `PATCH` | `/api/admin/opening-hours` | Öffnungszeiten bearbeiten |
| `POST` | `/api/admin/delivery-zones` | Lieferzone anlegen |
| `PATCH` | `/api/admin/delivery-zones/:id` | Lieferzone bearbeiten |
| `POST` | `/api/admin/coupons` | Gutschein anlegen |
| `GET` | `/api/admin/reports/sales` | Umsatzberichte |

Wichtige API-Regeln:

- Preise werden immer serverseitig aus der Datenbank berechnet.
- Produktpreise aus dem Browser werden nie vertraut.
- Gutscheine werden beim Checkout erneut geprüft.
- Zahlungsstatus wird nur über signierte Webhooks endgültig gesetzt.
- Jede Admin-Änderung wird im `AuditLog` gespeichert.

## 9. Admin-Dashboard-Design

### Navigation

- Übersicht
- Live-Bestellungen
- Speisekarte
- Kategorien
- Lieferzonen
- Öffnungszeiten
- Gutscheine
- Kunden
- Berichte
- Einstellungen

### Übersicht

Kennzahlen:

- heutiger Umsatz
- Anzahl Bestellungen
- Durchschnittlicher Warenkorb
- offene Bestellungen
- beliebteste Produkte
- Zahlungsmethoden-Verteilung

### Live-Bestellungen

Darstellung als Kanban oder kompakte Liste:

- Neu eingegangen
- Bestätigt
- In Zubereitung
- Bereit zur Abholung
- Unterwegs
- Abgeschlossen
- Storniert

Bestellkarte:

- Bestellnummer
- Abholung/Lieferung
- Kundendaten
- Zahlungsstatus
- Artikel mit Optionen
- Notizen
- Zeitstempel
- Buttons:
  - Bestätigen
  - In Zubereitung
  - Bereit
  - Unterwegs
  - Abgeschlossen
  - Stornieren

### Speisekartenverwaltung

Funktionen:

- Produkt anlegen/bearbeiten/deaktivieren.
- Bilder hochladen.
- Preis und Varianten pflegen.
- Extras und Pflichtoptionen verwalten.
- Allergene und Zusatzstoffe pflegen.
- Kategorie-Reihenfolge per Drag-and-drop.
- Produkte als "Beliebt" markieren.
- Temporär ausverkauft setzen.

### Lieferzonen

Funktionen:

- PLZ-basierte Zonen.
- Mindestbestellwert.
- Liefergebühr.
- kostenlose Lieferung ab Betrag.
- geschätzte Lieferzeit.
- Zone aktiv/inaktiv.

### Berichte

Auswertungen:

- Umsatz nach Tag, Woche, Monat und Zahlungsmethode.
- Produktverkäufe.
- Stornierungen.
- Gutscheinnutzung.
- Liefer-/Abholanteil.
- Durchschnittlicher Bestellwert.

## 10. User-Flow-Diagramme

### 10.1 Bestellung als Gast

```mermaid
flowchart TD
  A[Startseite] --> B[Speisekarte öffnen]
  B --> C[Produkt auswählen]
  C --> D[Optionen und Extras wählen]
  D --> E[In den Warenkorb]
  E --> F{Weiter bestellen?}
  F -- Ja --> B
  F -- Nein --> G[Warenkorb prüfen]
  G --> H[Lieferung oder Abholung wählen]
  H --> I[Kontaktdaten eingeben]
  I --> J[Adresse prüfen bei Lieferung]
  J --> K[Gutschein optional]
  K --> L[Zahlart wählen]
  L --> M[Bestellung prüfen]
  M --> N[Bestellung absenden]
  N --> O[Zahlung / Barzahlung]
  O --> P[Bestellbestätigung]
  P --> Q[Status verfolgen]
```

### 10.2 Kundenkonto und Wiederbestellung

```mermaid
flowchart TD
  A[Login] --> B[Kontoübersicht]
  B --> C[Bestellhistorie]
  C --> D[Frühere Bestellung auswählen]
  D --> E[Artikelverfügbarkeit prüfen]
  E --> F[In Warenkorb übernehmen]
  F --> G[Checkout]
```

### 10.3 Admin-Bestellbearbeitung

```mermaid
flowchart TD
  A[Neue Bestellung] --> B[Restaurant erhält Benachrichtigung]
  B --> C[Admin öffnet Bestellung]
  C --> D{Annehmen?}
  D -- Nein --> E[Stornieren und Kunde informieren]
  D -- Ja --> F[Status: Bestätigt]
  F --> G[Status: In Zubereitung]
  G --> H{Abholung oder Lieferung?}
  H -- Abholung --> I[Status: Bereit zur Abholung]
  H -- Lieferung --> J[Status: Unterwegs]
  I --> K[Status: Abgeschlossen]
  J --> L[Status: Geliefert]
  L --> K
```

## 11. Online-Bestellsystem

### Kernfunktionen

- Produktkatalog mit Kategorien.
- Produktvarianten:
  - Größe
  - Beilage
  - Soße
  - Extra Käse
  - Extra Fleisch
  - Schärfegrad
- Pflichtoptionen und optionale Extras.
- Warenkorb mit Live-Preisberechnung.
- Lieferung oder Abholung.
- Mindestbestellwert je Lieferzone.
- Liefergebühr je Lieferzone.
- Gutschein-/Rabattlogik.
- Zusammenfassung vor Zahlung.
- Order Tracking per Bestellnummer.
- Barzahlung als eigener Zahlungsstatus.

### Preislogik

Die Checkout-Berechnung erfolgt serverseitig:

1. Produkte und Varianten aus Datenbank laden.
2. Produktverfügbarkeit prüfen.
3. Optionen validieren.
4. Zwischensumme berechnen.
5. Lieferzone prüfen.
6. Mindestbestellwert prüfen.
7. Liefergebühr berechnen.
8. Gutschein anwenden.
9. Steueranteile berechnen.
10. Gesamtbetrag speichern.

### Bestellstatus

Kundenseitig sichtbare Status:

- Bestellung eingegangen
- Bestellung bestätigt
- In Zubereitung
- Bereit zur Abholung
- Unterwegs
- Geliefert
- Abgeschlossen
- Storniert

## 12. Zahlungsarchitektur

### Stripe

Unterstützt:

- Kreditkarte
- Apple Pay
- Google Pay

Ablauf:

1. Warenkorb validieren.
2. Bestellung mit Status `RECEIVED` und Payment `PENDING` erstellen.
3. Stripe Payment Intent erstellen.
4. Kunde zahlt.
5. Stripe sendet Webhook.
6. Webhook-Signatur validieren.
7. Zahlung als `PAID` markieren.
8. Bestellbestätigung senden.

### PayPal

Ablauf:

1. PayPal Order erstellen.
2. Kunde bestätigt bei PayPal.
3. Zahlung serverseitig capturen.
4. PayPal Webhook als zusätzliche Absicherung verarbeiten.
5. Zahlung als `PAID` markieren.

### Barzahlung

Ablauf:

1. Kunde wählt Barzahlung.
2. Bestellung wird mit `PaymentStatus.CASH_ON_DELIVERY` erstellt.
3. Restaurant erhält Hinweis "Barzahlung".
4. Rechnung/Quittung kann im Admin vorbereitet werden.

## 13. E-Mail-Workflow-Architektur

```mermaid
flowchart TD
  A[Bestellung erstellt] --> B{Zahlart}
  B -- Online bezahlt --> C[Payment Webhook bestätigt Zahlung]
  B -- Barzahlung --> D[Bestellung ohne Online-Zahlung bestätigen]
  C --> E[Kundenbestätigung senden]
  D --> E
  E --> F[Restaurantbenachrichtigung senden]
  F --> G[Statusänderung im Admin]
  G --> H[Kunde erhält Status-Update]
  H --> I[Liefer-/Abholbestätigung]
```

### Kundene-Mails

Alle E-Mails sind auf Deutsch.

1. **Bestellbestätigung**
   - Betreff: `Ihre Bestellung bei Mira Döner und Pizzahaus ist eingegangen`
   - Inhalt:
     - Bestellnummer
     - Artikel
     - Gesamtbetrag
     - Liefer-/Abholart
     - Adresse oder Abholhinweis
     - voraussichtliche Zeit
2. **Zahlungsbestätigung**
   - Betreff: `Zahlung erhalten - Bestellung {orderNumber}`
3. **Status-Updates**
   - `Ihre Bestellung wurde bestätigt`
   - `Ihre Bestellung ist in Zubereitung`
   - `Ihre Bestellung ist bereit zur Abholung`
   - `Ihre Bestellung ist unterwegs`
4. **Liefer-/Abholbestätigung**
   - Betreff: `Guten Appetit - Ihre Bestellung wurde abgeschlossen`
5. **Passwort zurücksetzen**
   - Betreff: `Passwort für Ihr Kundenkonto zurücksetzen`

### Restaurant-E-Mails

1. **Neue Bestellung**
   - Betreff: `Neue Bestellung #{orderNumber}`
   - Kundendaten
   - Telefonnummer
   - Lieferadresse
   - Artikel mit Optionen
   - Zahlungsstatus
   - Notizen
2. **Zahlungsfehler**
   - Betreff: `Zahlung fehlgeschlagen für Bestellung #{orderNumber}`
3. **Tageszusammenfassung optional**
   - Umsatz
   - Anzahl Bestellungen
   - Top-Produkte

### SMTP, SPF, DKIM und DMARC

Empfohlene Konfiguration:

- Versanddomain: `mail.miradoenerpizza.de` oder `bestellung.miradoenerpizza.de`
- Absender:
  - `bestellung@miradoenerpizza.de`
  - `info@miradoenerpizza.de`
- SMTP/API Provider:
  - Brevo, Postmark oder Mailgun EU
- DNS-Einträge:
  - SPF: Provider in SPF-Record aufnehmen.
  - DKIM: vom Provider gelieferte DKIM-Keys setzen.
  - DMARC: zunächst `p=none`, nach Monitoring auf `quarantine` oder `reject` erhöhen.
- Bounce-Handling:
  - Hard Bounces markieren.
  - Wiederholten Versand an ungültige Adressen vermeiden.
- Template-Rendering:
  - React Email oder MJML.
  - Plain-Text-Fallback für alle HTML-E-Mails.

## 14. SEO- und Marketing-Plan

### Lokale SEO

Zielseiten:

- `/`
- `/speisekarte`
- `/online-bestellung`
- `/liefergebiet`
- `/kontakt`

Keyword-Fokus:

- Döner Maikammer
- Pizza Maikammer
- Essen bestellen Maikammer
- Döner bestellen Maikammer
- Pizza bestellen Maikammer
- Mira Döner und Pizzahaus

Maßnahmen:

- Eindeutige Title Tags und Meta Descriptions.
- Strukturierte Überschriften.
- Lokale Inhalte für Maikammer.
- Google Business Profile verknüpfen.
- Konsistente NAP-Daten: Name, Adresse, Telefonnummer.
- Bewertungs-CTA nach abgeschlossener Bestellung.
- Sitemap.xml und robots.txt.

### Strukturierte Daten

Schema.org:

- `Restaurant`
- `LocalBusiness`
- `Menu`
- `MenuSection`
- `MenuItem`
- `PostalAddress`
- `OpeningHoursSpecification`
- `AggregateRating`, falls belastbare Bewertungen vorhanden sind

Beispiel:

```json
{
  "@context": "https://schema.org",
  "@type": "Restaurant",
  "name": "Mira Döner und Pizzahaus",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "Sankt-Martiner-Straße 6",
    "postalCode": "67487",
    "addressLocality": "Maikammer",
    "addressCountry": "DE"
  },
  "servesCuisine": ["Döner", "Pizza", "Türkisch", "Italienisch"],
  "priceRange": "€€",
  "url": "https://www.miradoenerpizza.de"
}
```

### Performance

- Server-side Rendering für SEO-Seiten.
- Bildoptimierung mit modernen Formaten.
- Lazy Loading für Speisekartenbilder.
- Caching für Menü und Öffnungszeiten.
- Kritische CSS-Optimierung.
- Minimierte Drittanbieter-Skripte.

### Analytics und Search Console

- Google Search Console einrichten.
- Google Analytics 4 nur mit Consent Mode.
- Cookie-Banner für nicht notwendige Dienste.
- Conversion Events:
  - Produkt hinzugefügt
  - Checkout begonnen
  - Bestellung abgeschlossen
  - Kontaktformular gesendet

### Social Media

- Open Graph Bilder.
- Instagram/TikTok-Verlinkung.
- Teilbare Produkt- und Angebotsseiten.
- Aktionen und Gutscheine über Admin pflegbar.

## 15. Sicherheitsplan

### Anwendungssicherheit

- HTTPS überall.
- HTTP Security Headers:
  - Content-Security-Policy
  - X-Frame-Options
  - X-Content-Type-Options
  - Referrer-Policy
  - Permissions-Policy
- CSRF-Schutz für mutierende Requests.
- Rate Limiting für:
  - Login
  - Registrierung
  - Kontaktformular
  - Checkout
  - Passwort-Reset
- Validierung mit Zod.
- Serverseitige Preisberechnung.
- Signierte Payment Webhooks.
- Admin-Rollen und Berechtigungen.
- Audit Logs für Admin-Aktionen.
- Sichere Passwort-Hashes mit Argon2 oder bcrypt.
- Session-Cookies mit `HttpOnly`, `Secure` und `SameSite=Lax`.

### Datenschutz und DSGVO

- Datenminimierung.
- Zweckbindung für Bestelldaten.
- Lösch- und Exportmöglichkeit für Kunden.
- Auftragsverarbeitungsverträge mit Hosting-, E-Mail- und Payment-Anbietern.
- Consent Management für Analytics und Marketing.
- Datenschutzerklärung mit allen Dienstleistern.
- Keine unnötigen Tracking-Skripte im Checkout.

### Betriebs- und Zahlungssicherheit

- Webhook Replay Protection.
- Payment-IDs eindeutig speichern.
- Idempotente Bestellerstellung.
- Admin-Zugriff mit starker Passwortregel und optional 2FA.
- Regelmäßige Datenbank-Backups.
- Monitoring für Fehler, Webhook-Ausfälle und E-Mail-Bounces.

## 16. Hosting-Infrastruktur

### Empfohlene Managed-Variante

```mermaid
flowchart LR
  DNS[DNS / Domain] --> Vercel[Vercel Next.js Hosting]
  Vercel --> DB[(Managed PostgreSQL)]
  Vercel --> Redis[(Managed Redis)]
  Vercel --> Storage[Bildspeicher]
  Vercel --> Email[E-Mail Provider]
  Vercel --> Stripe[Stripe]
  Vercel --> PayPal[PayPal]
  Vercel --> Monitoring[Monitoring]
```

Vorteile:

- Schnelle Bereitstellung.
- Automatische SSL-Zertifikate.
- Gute Next.js-Performance.
- Weniger Serverwartung.
- Skalierung bei Lastspitzen.

### Alternative mit deutscher Infrastruktur

- Hetzner Cloud Server.
- Docker Compose oder Kubernetes Light Setup.
- Nginx/Caddy Reverse Proxy.
- PostgreSQL Managed oder eigener PostgreSQL-Dienst.
- Redis.
- Object Storage.
- Uptime Monitoring.

Vorteile:

- Mehr Kontrolle.
- Hosting in Deutschland möglich.

Nachteile:

- Mehr Betriebsaufwand.
- Updates, Security Patches, Backups und Monitoring müssen aktiv gepflegt werden.

## 17. Entwicklungsetappen und Abhängigkeiten

Statt einer Kalender-Timeline sollte die Umsetzung in fachliche Meilensteine mit klaren Abhängigkeiten gegliedert werden:

### Phase 1: Fundament

- Next.js Projektsetup.
- Designsystem.
- Datenbank und Prisma.
- Auth-Grundlage.
- Basislayout, Navigation und Footer.
- Rechtliche Seiten als Content-Struktur.

Abhängigkeiten:

- Logo, Farben, Bilder und finale Restaurantdaten.
- Impressum/Datenschutz/AGB-Inhalte.

### Phase 2: Öffentliche Website

- Startseite.
- Speisekarte.
- Kontakt.
- Über Uns.
- Liefergebiet.
- SEO-Metadaten.
- Strukturierte Daten.

Abhängigkeiten:

- Bereinigte Speisekarte.
- Produktbilder.
- Öffnungszeiten und Lieferbedingungen.

### Phase 3: Bestellsystem

- Produktvarianten und Optionen.
- Warenkorb.
- Lieferung/Abholung.
- Mindestbestellwert und Liefergebühr.
- Gutscheine.
- Bestellzusammenfassung.
- Order Tracking.

Abhängigkeiten:

- Finale Preis- und Optionslogik.
- Lieferzonen.

### Phase 4: Payment

- Stripe Integration.
- PayPal Integration.
- Barzahlung.
- Webhook-Verarbeitung.
- Zahlungsstatus.

Abhängigkeiten:

- Verifizierte Händlerkonten.
- Live-/Test-API-Schlüssel.

### Phase 5: Kundenkonto

- Registrierung.
- Login.
- Passwort-Reset.
- Gespeicherte Adressen.
- Bestellhistorie.
- Wiederbestellung.

Abhängigkeiten:

- Datenschutztexte und E-Mail-Versand.

### Phase 6: Admin Dashboard

- Bestellverwaltung.
- Menüverwaltung.
- Kategorien.
- Öffnungszeiten.
- Lieferzonen.
- Gutscheine.
- Berichte.
- Audit Logs.

Abhängigkeiten:

- Rollenmodell.
- Admin-Zugriffskonzept.

### Phase 7: E-Mail, Betrieb und Launch

- E-Mail-Templates.
- SMTP/API-Versand.
- SPF/DKIM/DMARC.
- Monitoring.
- Backups.
- Analytics mit Consent.
- Search Console.
- Launch-Check.

Abhängigkeiten:

- DNS-Zugriff.
- E-Mail-Domain.
- Provider-Konten.

## 18. Empfohlenes visuelles Design

### Markenwirkung

Stil:

- Modern, warm, appetitlich und lokal.
- Hochwertige Food-Fotografie.
- Klare Kartenlayouts.
- Große Buttons für mobile Bestellungen.

Farben:

- Dunkles Anthrazit für Premium-Kontrast.
- Warmes Rot/Orange als Appetit- und CTA-Farbe.
- Creme/Off-White als Hintergrund.
- Grün sparsam für Frische und Statusanzeigen.

Typografie:

- Headline-Schrift mit Charakter, aber guter Lesbarkeit.
- Sans-Serif für UI und Bestellfluss.

Komponenten:

- Sticky Header mit "Jetzt bestellen".
- Mobile Bottom Bar für Warenkorb.
- Produktkarten mit klarer Preislogik.
- Fortschrittsanzeige im Checkout.
- Status-Timeline nach Bestellung.

## 19. Besondere Anforderungen für Deutschland

- Impressumspflicht.
- DSGVO-konforme Verarbeitung.
- Cookie-/Consent-Management für Analytics und Marketing.
- Preisangaben inklusive Mehrwertsteuer.
- Klare Lieferkosten vor Bestellabschluss.
- Mindestbestellwert transparent anzeigen.
- Allergene und Zusatzstoffe sauber ausweisen.
- Jugendschutzhinweis für alkoholische Getränke.
- AGB mit Zahlungs-, Storno- und Lieferbedingungen.
- Aufbewahrungspflichten und steuerliche Anforderungen mit Steuerberatung abstimmen.

## 20. Akzeptanzkriterien für den Relaunch

Website:

- Alle Inhalte sind vollständig auf Deutsch.
- Mobile, Tablet und Desktop funktionieren sauber.
- Pagespeed und Core Web Vitals sind gut.
- SEO-Metadaten und Schema Markup sind vorhanden.
- Kontaktformular versendet zuverlässig.

Bestellung:

- Kunde kann Produkte auswählen und konfigurieren.
- Warenkorb berechnet Preise korrekt.
- Lieferung und Abholung funktionieren.
- Mindestbestellwert und Liefergebühren greifen.
- Gutscheine funktionieren korrekt.
- Zusammenfassung erscheint vor Zahlung.
- PayPal, Stripe, Kreditkarte, Apple Pay, Google Pay und Barzahlung sind abgedeckt.
- Statusverfolgung funktioniert.

Kundenkonto:

- Registrierung/Login funktionieren.
- Passwort-Reset funktioniert.
- Adressen können gespeichert werden.
- Bestellhistorie ist sichtbar.
- Wiederbestellung ist möglich.

Admin:

- Bestellungen können live verwaltet werden.
- Produkte, Kategorien und Preise können gepflegt werden.
- Öffnungszeiten, Lieferzonen und Gutscheine sind konfigurierbar.
- Berichte liefern korrekte Umsatzzahlen.

Betrieb:

- E-Mails werden an Kunden und Restaurant versendet.
- SPF, DKIM und DMARC sind gesetzt.
- Backups laufen.
- Fehler werden überwacht.
- Datenschutz- und Rechtstexte sind veröffentlicht.

