import type { Metadata } from "next";
import { PasswordResetRequestForm } from "@/components/auth-forms";

export const metadata: Metadata = {
  title: "Passwort vergessen",
  description: "Fordern Sie einen Link zum Zurücksetzen Ihres Kundenkonto-Passworts an."
};

export default function ForgotPasswordPage() {
  return (
    <section className="section">
      <div className="container">
        <PasswordResetRequestForm />
      </div>
    </section>
  );
}
