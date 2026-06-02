import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth-forms";

export const metadata: Metadata = {
  title: "Registrieren",
  description: "Erstellen Sie ein Kundenkonto für Online-Bestellungen bei Mira Döner und Pizzahaus."
};

export default function RegisterPage() {
  return (
    <section className="section">
      <div className="container">
        <RegisterForm />
      </div>
    </section>
  );
}
