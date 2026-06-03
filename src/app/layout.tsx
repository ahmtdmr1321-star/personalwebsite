import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { restaurant } from "@/lib/restaurant-data";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.miradoenerpizza.de"),
  title: {
    default: "Mira Döner und Pizzahaus Maikammer | Döner, Pizza & Online Bestellung",
    template: "%s | Mira Döner und Pizzahaus"
  },
  description:
    "Modern online bestellen bei Mira Döner und Pizzahaus in Maikammer: Döner, Steinofenpizza, Pide, Lahmacun, Salate und Getränke.",
  applicationName: "Mira Döner und Pizzahaus",
  keywords: [
    "Döner Maikammer",
    "Pizza Maikammer",
    "Essen bestellen Maikammer",
    "Mira Döner und Pizzahaus",
    "Online Bestellung Maikammer"
  ],
  openGraph: {
    title: "Mira Döner und Pizzahaus Maikammer",
    description: "Döner, Steinofenpizza und Lieblingsgerichte online bestellen.",
    locale: "de_DE",
    siteName: "Mira Döner und Pizzahaus",
    type: "website"
  },
  robots: {
    index: true,
    follow: true
  }
};

const restaurantSchema = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  name: restaurant.name,
  url: "https://www.miradoenerpizza.de",
  servesCuisine: ["Döner", "Pizza", "Türkisch", "Italienisch"],
  priceRange: "€€",
  address: {
    "@type": "PostalAddress",
    streetAddress: restaurant.address,
    postalCode: restaurant.postalCode,
    addressLocality: restaurant.city,
    addressCountry: "DE"
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: restaurant.coordinates.latitude,
    longitude: restaurant.coordinates.longitude
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "11:00",
      closes: "22:00"
    },
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: "Sunday",
      opens: "12:00",
      closes: "22:00"
    }
  ]
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="de" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(restaurantSchema) }}
        />
        <div className="site-shell">
          <SiteHeader />
          <main>{children}</main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
