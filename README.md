# MrDrive Landau Clone

Produktionsnahes MVP eines deutschsprachigen Taxi-Buchungssystems für Landau in der Pfalz. Das Projekt enthält:

- **Backend:** Node.js, Express, PostgreSQL, JWT, Socket.io
- **Mobile App:** Expo React Native für iOS und Android
- **Admin Panel:** Next.js Web-App
- **Maps:** Google Maps Autocomplete, Place Details, Distanzberechnung und Live-Tracking
- **Sprache:** UI, API-Meldungen und Admin-Labels sind Deutsch

## Ordnerstruktur

```text
.
├── apps
│   ├── admin      # Next.js Admin-Panel
│   ├── backend    # Express REST API + Socket.io
│   └── mobile     # Expo React Native App
├── database
│   └── schema.sql # PostgreSQL Schema
└── docs
    └── API.md     # REST- und WebSocket-Dokumentation
```

## Voraussetzungen

- Node.js 20+
- npm 10+
- PostgreSQL 14+
- Google Maps API-Key mit Places API, Maps SDK, Distance Matrix API

## Lokales Setup

### 1. Abhängigkeiten installieren

```bash
npm install
```

### 2. PostgreSQL Datenbank erstellen

```bash
createdb mrdrive_landau
```

### 3. Backend konfigurieren

```bash
cp apps/backend/.env.example apps/backend/.env
```

Wichtige Variablen in `apps/backend/.env`:

```env
DATABASE_URL=postgres://postgres:postgres@localhost:5432/mrdrive_landau
JWT_SECRET=bitte-einen-langen-produktionswert-setzen
GOOGLE_MAPS_API_KEY=dein-google-maps-key
CORS_ORIGIN=http://localhost:3000,http://localhost:8081
```

### 4. Datenbank migrieren und Demo-Daten anlegen

```bash
npm run migrate --workspace apps/backend
npm run seed --workspace apps/backend
```

Demo-Zugänge:

- Admin: `admin@mrdrive-landau.de` / `Admin123!`
- Fahrer: `fahrer@mrdrive-landau.de` / `Fahrer123!`

### 5. Backend starten

```bash
npm run dev:backend
```

API: `http://localhost:4000`

### 6. Admin Panel starten

In einem zweiten Terminal:

```bash
NEXT_PUBLIC_API_URL=http://localhost:4000/api \
NEXT_PUBLIC_SOCKET_URL=http://localhost:4000 \
npm run dev:admin
```

Admin Panel: `http://localhost:3000`

### 7. Mobile App starten

In einem dritten Terminal:

```bash
EXPO_PUBLIC_API_URL=http://localhost:4000/api \
EXPO_PUBLIC_SOCKET_URL=http://localhost:4000 \
npm run dev:mobile
```

Für echte Geräte im selben Netzwerk muss `localhost` durch die LAN-IP des Backend-Rechners ersetzt werden.

## Funktionsumfang MVP

### Kunde

- Taxi bestellen mit Vorname, Nachname, E-Mail, Telefonnummer, Abholadresse und Zieladresse
- Google Maps Autocomplete und Place Details
- Distanzberechnung über Google Distance Matrix
- Statusanzeige in Echtzeit
- Live-Fahrerposition auf Karte

### Fahrer

- Login per E-Mail/Passwort
- Offene Anfragen sehen
- Fahrt annehmen oder ablehnen
- Status setzen: Fahrer unterwegs, Ankunft, Fahrt gestartet, Fahrt beendet
- GPS-Standort alle ca. 4 Sekunden senden

### Admin

- Dashboard mit Gesamtfahrten, aktiven Fahrten, abgeschlossenen und stornierten Fahrten
- Kundensuche, Blockieren, Aktivieren, Löschen
- Fahrer hinzufügen, bearbeiten, aktiv/inaktiv setzen
- Fahrtübersicht mit Route, Fahrer, Status, Zeitstempeln
- Analytik mit täglichen Fahrten und Umsatz-Schätzung
- Live-Updates über WebSocket

## Deployment-Hinweise

### Backend

- Als Node.js Service deployen.
- `DATABASE_URL`, `JWT_SECRET`, `GOOGLE_MAPS_API_KEY`, `CORS_ORIGIN` setzen.
- Migration vor Start ausführen: `npm run migrate --workspace apps/backend`.
- HTTPS und sichere CORS-Origin in Produktion erzwingen.

### Admin Panel

- Next.js auf Vercel, Render, Fly.io oder ähnlichem deployen.
- `NEXT_PUBLIC_API_URL` und `NEXT_PUBLIC_SOCKET_URL` auf die Backend-URL setzen.

### Mobile App

- Expo EAS Build verwenden.
- Google Maps API-Key in `apps/mobile/app.json` für iOS/Android eintragen oder über EAS Secrets injizieren.
- Für App Store und Play Store Bundle IDs prüfen:
  - iOS: `de.mrdrive.landau.clone`
  - Android: `de.mrdrive.landau.clone`

## API Dokumentation

Siehe [`docs/API.md`](docs/API.md).

## Zahlungsstruktur

Das MVP simuliert Barzahlung. Der Umsatz wird aus Grundpreis plus Kilometerpauschale geschätzt (`apps/backend/src/utils/pricing.js`). Für Stripe kann später eine Tabelle `payments` ergänzt und an den Fahrtabschluss gekoppelt werden.
