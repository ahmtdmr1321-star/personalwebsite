export function getEnv(name: string) {
  return process.env[name]?.trim();
}

export function requireEnv(name: string) {
  const value = getEnv(name);

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

export function getAppUrl() {
  return getEnv("NEXTAUTH_URL") ?? getEnv("APP_URL") ?? "http://localhost:3000";
}

export function isProduction() {
  return process.env.NODE_ENV === "production";
}
