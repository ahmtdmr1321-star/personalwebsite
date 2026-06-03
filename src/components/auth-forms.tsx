"use client";

import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function submit(formData: FormData) {
    setError("");
    const result = await signIn("credentials", {
      email: String(formData.get("email")),
      password: String(formData.get("password")),
      redirect: false
    });

    if (result?.error) {
      setError("Login fehlgeschlagen. Bitte prüfen Sie E-Mail und Passwort.");
      return;
    }

    router.push("/konto");
    router.refresh();
  }

  return (
    <form action={submit} className="form-card">
      <h2>Anmelden</h2>
      <div className="field-full">
        <label htmlFor="email">E-Mail-Adresse</label>
        <input className="input" id="email" name="email" type="email" required />
      </div>
      <div className="field-full">
        <label htmlFor="password">Passwort</label>
        <input className="input" id="password" name="password" type="password" required />
      </div>
      {error ? <p style={{ color: "var(--danger)" }}>{error}</p> : null}
      <button className="button" type="submit">
        Einloggen
      </button>
    </form>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const [message, setMessage] = useState("");

  async function submit(formData: FormData) {
    setMessage("");
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firstName: formData.get("firstName"),
        lastName: formData.get("lastName"),
        email: formData.get("email"),
        phone: formData.get("phone") || undefined,
        password: formData.get("password")
      })
    });

    if (!response.ok) {
      setMessage("Registrierung fehlgeschlagen. Bitte prüfen Sie Ihre Angaben.");
      return;
    }

    await signIn("credentials", {
      email: String(formData.get("email")),
      password: String(formData.get("password")),
      redirect: false
    });
    router.push("/konto");
    router.refresh();
  }

  return (
    <form action={submit} className="form-card">
      <h2>Konto erstellen</h2>
      <div className="field-grid">
        <div className="field">
          <label htmlFor="firstName">Vorname</label>
          <input className="input" id="firstName" name="firstName" required />
        </div>
        <div className="field">
          <label htmlFor="lastName">Nachname</label>
          <input className="input" id="lastName" name="lastName" required />
        </div>
        <div className="field">
          <label htmlFor="email">E-Mail-Adresse</label>
          <input className="input" id="email" name="email" type="email" required />
        </div>
        <div className="field">
          <label htmlFor="phone">Telefon</label>
          <input className="input" id="phone" name="phone" type="tel" />
        </div>
        <div className="field-full">
          <label htmlFor="password">Passwort</label>
          <input className="input" id="password" name="password" minLength={10} type="password" required />
        </div>
      </div>
      {message ? <p style={{ color: "var(--danger)" }}>{message}</p> : null}
      <button className="button" type="submit">
        Registrieren
      </button>
    </form>
  );
}

export function PasswordResetRequestForm() {
  const [message, setMessage] = useState("");

  async function submit(formData: FormData) {
    const response = await fetch("/api/auth/password-reset/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: formData.get("email") })
    });
    setMessage(
      response.ok
        ? "Wenn ein Konto existiert, wurde eine E-Mail versendet."
        : "Die Anfrage konnte nicht verarbeitet werden."
    );
  }

  return (
    <form action={submit} className="form-card">
      <h2>Passwort vergessen</h2>
      <div className="field-full">
        <label htmlFor="email">E-Mail-Adresse</label>
        <input className="input" id="email" name="email" type="email" required />
      </div>
      {message ? <p>{message}</p> : null}
      <button className="button" type="submit">
        Link anfordern
      </button>
    </form>
  );
}

export function PasswordResetConfirmForm() {
  const searchParams = useSearchParams();
  const [message, setMessage] = useState("");

  async function submit(formData: FormData) {
    const response = await fetch("/api/auth/password-reset/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: searchParams.get("token"),
        password: formData.get("password")
      })
    });
    setMessage(response.ok ? "Ihr Passwort wurde aktualisiert." : "Der Link ist ungültig oder abgelaufen.");
  }

  return (
    <form action={submit} className="form-card">
      <h2>Neues Passwort vergeben</h2>
      <div className="field-full">
        <label htmlFor="password">Neues Passwort</label>
        <input className="input" id="password" name="password" minLength={10} type="password" required />
      </div>
      {message ? <p>{message}</p> : null}
      <button className="button" type="submit">
        Passwort speichern
      </button>
    </form>
  );
}
