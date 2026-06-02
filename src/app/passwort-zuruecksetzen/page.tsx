import type { Metadata } from "next";
import { PasswordResetConfirmForm } from "@/components/auth-forms";

export const metadata: Metadata = {
  title: "Passwort zurücksetzen",
  description: "Vergeben Sie ein neues Passwort für Ihr Kundenkonto."
};

export default function ResetPasswordPage() {
  return (
    <section className="section">
      <div className="container">
        <PasswordResetConfirmForm />
      </div>
    </section>
  );
}
