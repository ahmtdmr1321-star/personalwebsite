import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export const metadata: Metadata = {
  title: "Mein Konto",
  description: "Kundenkonto mit Bestellhistorie und gespeicherten Adressen."
};

export default async function AccountPage() {
  const session = await getCurrentSession();
  if (!session?.user?.id) {
    redirect("/anmelden");
  }

  const [orders, addresses] = await Promise.all([
    prisma.order.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      include: { items: true },
      take: 10
    }),
    prisma.address.findMany({
      where: { userId: session.user.id },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }]
    })
  ]);

  return (
    <section className="section">
      <div className="container">
        <span className="eyebrow">Mein Konto</span>
        <h1>Willkommen, {session.user.firstName ?? session.user.email}</h1>
        <div className="admin-grid" style={{ marginTop: 24 }}>
          <div className="admin-card">
            <h2>Bestellhistorie</h2>
            {orders.length ? (
              orders.map((order) => (
                <div className="cart-line" key={order.id}>
                  <div>
                    <strong>{order.orderNumber}</strong>
                    <p>{order.status} · {order.items.length} Artikel</p>
                  </div>
                  <strong>{(order.totalCents / 100).toLocaleString("de-DE", { style: "currency", currency: "EUR" })}</strong>
                </div>
              ))
            ) : (
              <p>Noch keine Bestellungen vorhanden.</p>
            )}
            <Link className="button" href="/online-bestellung">
              Erneut bestellen
            </Link>
          </div>
          <div className="admin-card">
            <h2>Gespeicherte Adressen</h2>
            {addresses.length ? (
              addresses.map((address) => (
                <p key={address.id}>
                  <strong>{address.firstName} {address.lastName}</strong>
                  <br />
                  {address.street} {address.houseNumber}, {address.postalCode} {address.city}
                </p>
              ))
            ) : (
              <p>Sie haben noch keine Adresse gespeichert.</p>
            )}
          </div>
          <div className="admin-card">
            <h2>Konto</h2>
            <p>
              E-Mail: {session.user.email}
              <br />
              Rolle: {session.user.role}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
