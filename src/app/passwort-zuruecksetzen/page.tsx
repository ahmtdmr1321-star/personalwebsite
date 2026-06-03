import type { Metadata } from "next";
import { Suspense } from "react";
import { PasswordResetConfirmForm } from "@/components/auth-forms";

export const metadata: Metadata = {
  title: "Passwort zurücksetzen",
  description: "Vergeben Sie ein neues Passwort für Ihr Kundenkonto."
};

export default function ResetPasswordPage() {
  return (
    <section className="section">
      <div className="container">
        <Suspense fallback={<div className="form-card">Formular wird geladen...</div>}>
          <PasswordResetConfirmForm />
        </Suspense>
      </div>
    </section>
  );
}
