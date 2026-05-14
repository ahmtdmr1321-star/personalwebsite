'use client';

import { useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import { api, SOCKET_URL } from '../lib/api';

const emptyDriver = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  password: '',
  licenseNumber: '',
  vehicleModel: '',
  vehiclePlate: '',
  active: true,
  available: true
};

const statusText = {
  WARTET_AUF_BESTAETIGUNG: 'Wartet auf Bestätigung',
  ANGENOMMEN: 'Angenommen',
  FAHRER_UNTERWEGS: 'Fahrer unterwegs',
  ANGEKOMMEN: 'Ankunft',
  FAHRT_GESTARTET: 'Fahrt gestartet',
  FAHRT_BEENDET: 'Fahrt beendet',
  ABGELEHNT: 'Abgelehnt',
  STORNIERT: 'Storniert'
};

export default function AdminPage() {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState('admin@mrdrive-landau.de');
  const [password, setPassword] = useState('Admin123!');
  const [dashboard, setDashboard] = useState(null);
  const [users, setUsers] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [rides, setRides] = useState([]);
  const [search, setSearch] = useState('');
  const [driverForm, setDriverForm] = useState(emptyDriver);
  const [editingDriverId, setEditingDriverId] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem('mrdrive-admin');
    if (stored) {
      const parsed = JSON.parse(stored);
      setToken(parsed.token);
      setUser(parsed.user);
    }
  }, []);

  useEffect(() => {
    if (!token) {
      return;
    }
    loadAll();
    const socket = io(SOCKET_URL, { auth: { token } });
    socket.on('ride:created', (ride) => setRides((current) => [ride, ...current]));
    socket.on('ride:updated', (ride) =>
      setRides((current) => current.map((item) => (item.id === ride.id ? ride : item)))
    );
    socket.on('driver:location', () => loadDrivers());
    return () => socket.disconnect();
  }, [token]);

  const loadAll = async () => {
    await Promise.all([loadDashboard(), loadUsers(), loadDrivers(), loadRides()]);
  };

  const loadDashboard = async () => {
    const { dashboard } = await api.dashboard(token);
    setDashboard(dashboard);
  };

  const loadUsers = async () => {
    const { users } = await api.users(token, search);
    setUsers(users);
  };

  const loadDrivers = async () => {
    const { drivers } = await api.drivers(token);
    setDrivers(drivers);
  };

  const loadRides = async () => {
    const { rides } = await api.rides(token, search);
    setRides(rides);
  };

  const login = async (event) => {
    event.preventDefault();
    try {
      setLoading(true);
      const result = await api.login(email, password);
      if (result.user.role !== 'ADMIN') {
        throw new Error('Nur Administratoren können das Admin-Panel nutzen.');
      }
      window.localStorage.setItem('mrdrive-admin', JSON.stringify(result));
      setToken(result.token);
      setUser(result.user);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    window.localStorage.removeItem('mrdrive-admin');
    setToken(null);
    setUser(null);
  };

  const saveDriver = async (event) => {
    event.preventDefault();
    try {
      setLoading(true);
      const payload = { ...driverForm };
      if (!payload.password) {
        delete payload.password;
      }
      await api.saveDriver(token, payload, editingDriverId);
      setDriverForm(emptyDriver);
      setEditingDriverId(null);
      setMessage('Fahrer wurde gespeichert.');
      await loadDrivers();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const editDriver = (driver) => {
    setEditingDriverId(driver.driver.id);
    setDriverForm({
      firstName: driver.firstName,
      lastName: driver.lastName,
      email: driver.email,
      phone: driver.phone || '',
      password: '',
      licenseNumber: driver.driver.licenseNumber || '',
      vehicleModel: driver.driver.vehicleModel || '',
      vehiclePlate: driver.driver.vehiclePlate || '',
      active: driver.driver.active,
      available: driver.driver.available
    });
  };

  const changeUserStatus = async (userId, status) => {
    await api.updateUserStatus(token, userId, status);
    await loadUsers();
  };

  const deleteUser = async (userId) => {
    if (!window.confirm('Benutzer wirklich löschen?')) {
      return;
    }
    await api.deleteUser(token, userId);
    await loadUsers();
  };

  const maxDailyRides = useMemo(
    () => Math.max(...(dashboard?.dailyRides || [{ rides: 1 }]).map((item) => item.rides), 1),
    [dashboard]
  );

  if (!token) {
    return (
      <main className="login">
        <form className="card" onSubmit={login}>
          <h1>MrDrive Landau Admin</h1>
          <p className="muted">Bitte als Administrator anmelden.</p>
          {message ? <p className="badge danger">{message}</p> : null}
          <input className="input" value={email} onChange={(event) => setEmail(event.target.value)} />
          <input
            className="input"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <button className="button" disabled={loading}>
            Einloggen
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="shell">
      <header className="topbar">
        <div>
          <h1>MrDrive Landau Admin</h1>
          <p>Dashboard, Kunden, Fahrer, Fahrten und Analysen</p>
        </div>
        <div>
          <span className="muted">Angemeldet: {user?.email}</span>{' '}
          <button className="button secondary" onClick={logout}>
            Abmelden
          </button>
        </div>
      </header>

      <section className="content">
        {message ? <div className="card">{message}</div> : null}
        <section className="grid">
          <Metric label="Fahrten gesamt" value={dashboard?.totalRides || 0} />
          <Metric label="Aktive Fahrten" value={dashboard?.activeRides || 0} />
          <Metric label="Abgeschlossen" value={dashboard?.completedRides || 0} />
          <Metric label="Storniert" value={dashboard?.cancelledRides || 0} />
          <Metric label="Aktive Fahrer" value={dashboard?.activeDrivers || 0} />
          <Metric label="Umsatz-Schätzung" value={`${((dashboard?.revenueEstimateCents || 0) / 100).toFixed(2)} €`} />
        </section>

        <section className="card">
          <div className="section-title">
            <h2>Analytik: tägliche Fahrten</h2>
          </div>
          <div className="chart">
            {(dashboard?.dailyRides || []).map((item) => (
              <div key={item.date}>
                <div className="bar" style={{ height: `${Math.max(6, (item.rides / maxDailyRides) * 160)}px` }} />
                <div className="bar-label">{item.date.slice(5)}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <div className="section-title">
            <h2>Kundenverwaltung</h2>
            <div>
              <input
                className="input"
                placeholder="Benutzer suchen"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <button className="button secondary" onClick={() => Promise.all([loadUsers(), loadRides()])}>
                Suchen
              </button>
            </div>
          </div>
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>E-Mail</th>
                <th>Rolle</th>
                <th>Status</th>
                <th>Aktionen</th>
              </tr>
            </thead>
            <tbody>
              {users.map((item) => (
                <tr key={item.id}>
                  <td>
                    {item.firstName} {item.lastName}
                  </td>
                  <td>{item.email}</td>
                  <td>{item.role}</td>
                  <td>
                    <span className={item.status === 'BLOCKED' ? 'badge danger' : 'badge'}>{item.status}</span>
                  </td>
                  <td>
                    <button className="button secondary" onClick={() => changeUserStatus(item.id, 'BLOCKED')}>
                      Blockieren
                    </button>{' '}
                    <button className="button secondary" onClick={() => changeUserStatus(item.id, 'ACTIVE')}>
                      Aktivieren
                    </button>{' '}
                    <button className="button danger" onClick={() => deleteUser(item.id)}>
                      Löschen
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="card">
          <div className="section-title">
            <h2>Fahrerverwaltung</h2>
          </div>
          <form className="form" onSubmit={saveDriver}>
            {Object.entries({
              firstName: 'Vorname',
              lastName: 'Nachname',
              email: 'E-Mail',
              phone: 'Telefonnummer',
              password: 'Passwort',
              licenseNumber: 'Lizenznummer',
              vehicleModel: 'Fahrzeug',
              vehiclePlate: 'Kennzeichen'
            }).map(([key, label]) => (
              <input
                key={key}
                className="input"
                placeholder={label}
                type={key === 'password' ? 'password' : 'text'}
                value={driverForm[key]}
                onChange={(event) => setDriverForm((current) => ({ ...current, [key]: event.target.value }))}
              />
            ))}
            <select
              className="input"
              value={driverForm.active ? 'true' : 'false'}
              onChange={(event) => setDriverForm((current) => ({ ...current, active: event.target.value === 'true' }))}
            >
              <option value="true">Aktiv</option>
              <option value="false">Inaktiv</option>
            </select>
            <button className="button" disabled={loading}>
              {editingDriverId ? 'Fahrer aktualisieren' : 'Fahrer hinzufügen'}
            </button>
          </form>

          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Fahrzeug</th>
                <th>Status</th>
                <th>Standort</th>
                <th>Aktion</th>
              </tr>
            </thead>
            <tbody>
              {drivers.map((driver) => (
                <tr key={driver.driver.id}>
                  <td>
                    {driver.firstName} {driver.lastName}
                    <br />
                    <span className="muted">{driver.email}</span>
                  </td>
                  <td>
                    {driver.driver.vehicleModel || '-'}
                    <br />
                    <span className="muted">{driver.driver.vehiclePlate || '-'}</span>
                  </td>
                  <td>
                    <span className={driver.driver.active ? 'badge' : 'badge danger'}>
                      {driver.driver.active ? 'aktiv' : 'inaktiv'}
                    </span>
                  </td>
                  <td>
                    {driver.driver.currentLat ? `${driver.driver.currentLat}, ${driver.driver.currentLng}` : 'Noch kein Standort'}
                  </td>
                  <td>
                    <button className="button secondary" onClick={() => editDriver(driver)}>
                      Bearbeiten
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="card">
          <div className="section-title">
            <h2>Fahrtverwaltung</h2>
          </div>
          <table className="table">
            <thead>
              <tr>
                <th>Kunde</th>
                <th>Route</th>
                <th>Fahrer</th>
                <th>Status</th>
                <th>Zeitstempel</th>
                <th>Umsatz</th>
              </tr>
            </thead>
            <tbody>
              {rides.map((ride) => (
                <tr key={ride.id}>
                  <td>
                    {ride.firstName} {ride.lastName}
                    <br />
                    <span className="muted">{ride.email}</span>
                  </td>
                  <td>
                    <strong>Abholung:</strong> {ride.pickup.address}
                    <br />
                    <strong>Ziel:</strong> {ride.destination.address}
                  </td>
                  <td>
                    {ride.driver ? `${ride.driver.firstName} ${ride.driver.lastName}` : 'Noch nicht zugewiesen'}
                  </td>
                  <td>
                    <span className="badge">{statusText[ride.status] || ride.status}</span>
                  </td>
                  <td>
                    Erstellt: {new Date(ride.createdAt).toLocaleString('de-DE')}
                    {ride.completedAt ? (
                      <>
                        <br />
                        Beendet: {new Date(ride.completedAt).toLocaleString('de-DE')}
                      </>
                    ) : null}
                  </td>
                  <td>{(ride.estimatedRevenueCents / 100).toFixed(2)} €</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </section>
    </main>
  );
}

function Metric({ label, value }) {
  return (
    <div className="card">
      <div className="metric">{label}</div>
      <div className="metric-value">{value}</div>
    </div>
  );
}
