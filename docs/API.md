# MrDrive Landau Clone API

Basis-URL lokal: `http://localhost:4000/api`

Alle geschützten Endpunkte erwarten:

```http
Authorization: Bearer <JWT>
Content-Type: application/json
```

## Rollen

- `CUSTOMER` - Kunde, kann eigene Fahrten sehen.
- `DRIVER` - Fahrer, sieht offene Anfragen und steuert Fahrtstatus.
- `ADMIN` - Admin-Panel, volle Verwaltung.

## Authentifizierung

### Registrierung

`POST /auth/register`

```json
{
  "firstName": "Anna",
  "lastName": "Kundin",
  "email": "anna@example.com",
  "phone": "+49 6341 123456",
  "password": "geheim123",
  "role": "CUSTOMER"
}
```

### Login

`POST /auth/login`

```json
{
  "email": "fahrer@mrdrive-landau.de",
  "password": "Fahrer123!"
}
```

Antwort:

```json
{
  "token": "jwt-token",
  "user": {
    "id": "uuid",
    "firstName": "Max",
    "lastName": "Fahrer",
    "role": "DRIVER"
  }
}
```

## Fahrten

### Taxi bestellen

`POST /rides`

Kann anonym oder als eingeloggter Kunde aufgerufen werden.

```json
{
  "firstName": "Anna",
  "lastName": "Kundin",
  "email": "anna@example.com",
  "phone": "+49 6341 123456",
  "pickupAddress": "Rathausplatz 1, 76829 Landau in der Pfalz",
  "pickupPlaceId": "google-place-id",
  "pickupLat": 49.1989,
  "pickupLng": 8.1186,
  "destinationAddress": "Hauptbahnhof Landau, 76829 Landau",
  "destinationPlaceId": "google-place-id",
  "destinationLat": 49.1982,
  "destinationLng": 8.1241,
  "distanceMeters": 2300,
  "durationSeconds": 420
}
```

Startstatus: `WARTET_AUF_BESTAETIGUNG`.

### Fahrten auflisten

`GET /rides?status=WARTET_AUF_BESTAETIGUNG&search=landau`

- Admin sieht alle Fahrten.
- Kunde sieht eigene Fahrten.
- Fahrer sieht zugewiesene Fahrten.

### Offene Fahrer-Anfragen

`GET /rides/incoming`

Nur `DRIVER`.

### Fahrtstatus ändern

`PATCH /rides/:rideId/status`

Nur `DRIVER` oder `ADMIN`.

```json
{
  "status": "ANGENOMMEN",
  "note": "Fahrer übernimmt die Fahrt."
}
```

Unterstützte Statuswerte:

- `ANGENOMMEN`
- `FAHRER_UNTERWEGS`
- `ANGEKOMMEN`
- `FAHRT_GESTARTET`
- `FAHRT_BEENDET`
- `ABGELEHNT`
- `STORNIERT`

## Fahrer

### Fahrer auflisten

`GET /drivers`

Nur `ADMIN`.

### Fahrer hinzufügen

`POST /drivers`

```json
{
  "firstName": "Max",
  "lastName": "Fahrer",
  "email": "max@example.com",
  "phone": "+49 6341 111111",
  "password": "Fahrer123!",
  "licenseNumber": "LD-MVP-001",
  "vehicleModel": "Mercedes E-Klasse",
  "vehiclePlate": "LD MD 100",
  "active": true,
  "available": true
}
```

### Fahrer bearbeiten

`PUT /drivers/:driverId`

Gleicher Payload wie beim Hinzufügen.

## Benutzerverwaltung

### Benutzer suchen

`GET /users?search=anna&role=CUSTOMER`

Nur `ADMIN`.

### Benutzer blockieren/aktivieren

`PATCH /users/:userId/status`

```json
{
  "status": "BLOCKED"
}
```

Statuswerte: `ACTIVE`, `INACTIVE`, `BLOCKED`.

### Benutzer löschen

`DELETE /users/:userId`

## Admin Dashboard

`GET /admin/dashboard`

Antwort enthält:

- `totalRides`
- `activeRides`
- `completedRides`
- `cancelledRides`
- `activeDrivers`
- `revenueEstimateCents`
- `dailyRides`

## Google Maps Proxy

Der Backend-Proxy hält den API-Key aus den Apps heraus.

- `GET /maps/autocomplete?input=Rathausplatz Landau`
- `GET /maps/place/:placeId`
- `GET /maps/distance?origin=<adresse>&destination=<adresse>`

## WebSocket Events

Socket.io URL lokal: `http://localhost:4000`

Handshake:

```js
io("http://localhost:4000", { auth: { token } });
```

### Client -> Server

- `ride:join` mit `rideId` - Kunde/Admin tritt dem Fahrtraum bei.
- `driver:location` - Fahrer sendet Standort:

```json
{
  "rideId": "uuid",
  "lat": 49.1989,
  "lng": 8.1186,
  "heading": 120,
  "speed": 12.5
}
```

### Server -> Client

- `ride:created` - neue Taxi-Anfrage für Fahrer/Admin.
- `ride:updated` - Status, Fahrer oder Details haben sich geändert.
- `driver:location` - Live-Standort des Fahrers.
