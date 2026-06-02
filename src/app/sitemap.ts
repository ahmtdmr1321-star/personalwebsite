import type { MetadataRoute } from "next";

const routes = [
  "",
  "/speisekarte",
  "/online-bestellung",
  "/kontakt",
  "/ueber-uns",
  "/liefergebiet",
  "/anmelden",
  "/registrieren",
  "/passwort-vergessen",
  "/impressum",
  "/datenschutz",
  "/agb"
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({
    url: `https://www.miradoenerpizza.de${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" || route === "/speisekarte" ? "daily" : "weekly",
    priority: route === "" ? 1 : route === "/online-bestellung" ? 0.9 : 0.7
  }));
}
