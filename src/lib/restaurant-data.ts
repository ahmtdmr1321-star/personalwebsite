export type MenuCategory = {
  id: string;
  name: string;
  description: string;
};

export type ProductOption = {
  id: string;
  name: string;
  price: number;
};

export type ProductVariant = {
  id: string;
  name: string;
  price: number;
};

export type Product = {
  id: string;
  number?: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  imageGradient: string;
  tags: string[];
  popular?: boolean;
  vegetarian?: boolean;
  spicy?: boolean;
  ageRestricted?: boolean;
  variants?: ProductVariant[];
  options?: ProductOption[];
  allergens?: string[];
  additives?: string[];
};

export type DeliveryZone = {
  name: string;
  postalCodes: string[];
  minimumOrder: number;
  deliveryFee: number;
  freeDeliveryFrom: number;
  estimatedTime: string;
};

export const restaurant = {
  name: "Mira Döner und Pizzahaus",
  city: "Maikammer",
  address: "Sankt-Martiner-Straße 6",
  postalCode: "67487",
  country: "Deutschland",
  phone: "+49 6321 000000",
  email: "bestellung@miradoenerpizza.de",
  slogan: "Döner, Steinofenpizza und frische Lieblingsgerichte in Maikammer.",
  openingHours: [
    { label: "Montag - Samstag", value: "11:00 - 22:00 Uhr" },
    { label: "Sonntag", value: "12:00 - 22:00 Uhr" },
    { label: "Abholung", value: "bis 21:45 Uhr" }
  ],
  coordinates: {
    latitude: 49.305,
    longitude: 8.132
  }
};

export const categories: MenuCategory[] = [
  {
    id: "doener",
    name: "Döner Gerichte",
    description: "Klassiker mit frischem Salat, hausgemachter Soße und saftigem Dönerfleisch."
  },
  {
    id: "pizza",
    name: "Pizza aus dem Steinofen",
    description: "Knuspriger Boden, aromatische Tomatensoße und beliebte Beläge."
  },
  {
    id: "pide",
    name: "Pide & Lahmacun",
    description: "Herzhaft gefüllte Teigspezialitäten, frisch gebacken."
  },
  {
    id: "snacks",
    name: "Snacks & Beilagen",
    description: "Pommes, Nuggets, Weinblätter und kleine Extras für zwischendurch."
  },
  {
    id: "salate",
    name: "Salate",
    description: "Frische Salate mit knackigem Gemüse und passenden Toppings."
  },
  {
    id: "getraenke",
    name: "Getränke",
    description: "Alkoholfreie und alkoholische Getränke zur Bestellung."
  }
];

const sauceOptions: ProductOption[] = [
  { id: "knoblauch", name: "Knoblauchsoße", price: 0 },
  { id: "scharf", name: "Scharfe Soße", price: 0 },
  { id: "joghurt", name: "Joghurtsoße", price: 0 },
  { id: "extra-sosse", name: "Extra Soße", price: 1 }
];

const extraOptions: ProductOption[] = [
  { id: "weichkaese", name: "Weichkäse", price: 1 },
  { id: "extra-fleisch", name: "Extra Dönerfleisch", price: 2.5 },
  { id: "extra-kaese", name: "Extra Käse", price: 1.5 },
  { id: "jalapenos", name: "Jalapeños", price: 1 }
];

const pizzaVariants: ProductVariant[] = [
  { id: "klein", name: "Klein", price: 0 },
  { id: "gross", name: "Groß", price: 2.5 },
  { id: "familie", name: "Familienpizza", price: 9 }
];

export const products: Product[] = [
  {
    id: "doener-kebab-gross",
    number: "01",
    categoryId: "doener",
    name: "Döner Kebab Groß",
    description: "Mit Dönerfleisch, Salat und Soße im Fladenbrot.",
    price: 7,
    imageGradient: "from-orange-500 to-red-700",
    tags: ["Beliebt", "Hausklassiker"],
    popular: true,
    options: [...sauceOptions, ...extraOptions],
    allergens: ["Gluten", "Milch"]
  },
  {
    id: "doener-kebab-klein",
    number: "02",
    categoryId: "doener",
    name: "Döner Kebab Klein",
    description: "Kleiner Döner mit Fleisch, Salat und Soße.",
    price: 6,
    imageGradient: "from-amber-500 to-orange-700",
    tags: ["Klein"],
    options: [...sauceOptions, ...extraOptions],
    allergens: ["Gluten", "Milch"]
  },
  {
    id: "mega-doener",
    number: "05",
    categoryId: "doener",
    name: "Mega Döner",
    description: "Extra großer Döner mit viel Dönerfleisch, Salat und Soße.",
    price: 9,
    imageGradient: "from-red-500 to-stone-900",
    tags: ["Extra groß", "Beliebt"],
    popular: true,
    options: [...sauceOptions, ...extraOptions],
    allergens: ["Gluten", "Milch"]
  },
  {
    id: "yufka-doener",
    number: "10",
    categoryId: "doener",
    name: "Yufka Döner",
    description: "Teigrolle mit Dönerfleisch, Salat und Soße.",
    price: 8,
    imageGradient: "from-yellow-500 to-red-600",
    tags: ["Gerollt"],
    options: [...sauceOptions, ...extraOptions],
    allergens: ["Gluten", "Milch"]
  },
  {
    id: "doener-teller",
    number: "16",
    categoryId: "doener",
    name: "Döner Teller",
    description: "Mit Salat, Pommes oder Reis und Soße.",
    price: 11,
    imageGradient: "from-stone-700 to-orange-600",
    tags: ["Tellergericht"],
    popular: true,
    options: [
      { id: "pommes", name: "Mit Pommes", price: 0 },
      { id: "reis", name: "Mit Reis", price: 0 },
      ...sauceOptions,
      ...extraOptions
    ],
    allergens: ["Milch"]
  },
  {
    id: "falafel-yufka",
    number: "20",
    categoryId: "doener",
    name: "Falafel im Yufka",
    description: "Mit Kichererbsenbällchen, Salat und Soße.",
    price: 8,
    imageGradient: "from-lime-600 to-emerald-800",
    tags: ["Vegetarisch"],
    vegetarian: true,
    options: sauceOptions,
    allergens: ["Gluten", "Sesam"]
  },
  {
    id: "pizza-margherita",
    number: "31",
    categoryId: "pizza",
    name: "Pizza Margherita",
    description: "Mit Tomatensoße und Käse.",
    price: 9,
    imageGradient: "from-red-600 to-yellow-500",
    tags: ["Vegetarisch", "Klassiker"],
    popular: true,
    vegetarian: true,
    variants: pizzaVariants,
    options: extraOptions,
    allergens: ["Gluten", "Milch"]
  },
  {
    id: "pizza-salami",
    number: "34",
    categoryId: "pizza",
    name: "Pizza Salami",
    description: "Mit würziger Salami und Käse.",
    price: 9.5,
    imageGradient: "from-red-700 to-orange-500",
    tags: ["Beliebt"],
    popular: true,
    variants: pizzaVariants,
    options: extraOptions,
    allergens: ["Gluten", "Milch"]
  },
  {
    id: "pizza-tonno",
    number: "42",
    categoryId: "pizza",
    name: "Pizza Tonno",
    description: "Mit Thunfisch und Zwiebeln.",
    price: 10,
    imageGradient: "from-sky-700 to-stone-800",
    tags: ["Fisch"],
    variants: pizzaVariants,
    options: extraOptions,
    allergens: ["Gluten", "Milch", "Fisch"]
  },
  {
    id: "pizza-doener",
    number: "58",
    categoryId: "pizza",
    name: "Pizza Döner",
    description: "Mit Dönerfleisch, Peperoni und Zwiebeln.",
    price: 10.5,
    imageGradient: "from-orange-600 to-red-900",
    tags: ["Hauspizza", "Beliebt"],
    popular: true,
    variants: pizzaVariants,
    options: extraOptions,
    allergens: ["Gluten", "Milch"]
  },
  {
    id: "pizza-vegetaria",
    number: "54",
    categoryId: "pizza",
    name: "Pizza Vegetaria",
    description: "Mit Broccoli, Paprika, Champignons und Tomaten.",
    price: 10,
    imageGradient: "from-green-600 to-yellow-500",
    tags: ["Vegetarisch"],
    vegetarian: true,
    variants: pizzaVariants,
    options: extraOptions,
    allergens: ["Gluten", "Milch"]
  },
  {
    id: "pizza-sucuk",
    number: "61",
    categoryId: "pizza",
    name: "Pizza Sucuk",
    description: "Mit türkischer Knoblauchwurst.",
    price: 10,
    imageGradient: "from-red-800 to-amber-600",
    tags: ["Würzig"],
    variants: pizzaVariants,
    options: extraOptions,
    allergens: ["Gluten", "Milch"]
  },
  {
    id: "pide-weichkaese",
    number: "75",
    categoryId: "pide",
    name: "Pide mit Weichkäse",
    description: "Frisch gebackene Pide mit cremigem Weichkäse.",
    price: 8.5,
    imageGradient: "from-yellow-600 to-orange-700",
    tags: ["Vegetarisch"],
    vegetarian: true,
    options: extraOptions,
    allergens: ["Gluten", "Milch"]
  },
  {
    id: "pide-doenerfleisch",
    number: "77",
    categoryId: "pide",
    name: "Pide mit Dönerfleisch",
    description: "Pide mit Dönerfleisch und Käse.",
    price: 10,
    imageGradient: "from-orange-600 to-stone-800",
    tags: ["Herzhaft"],
    options: extraOptions,
    allergens: ["Gluten", "Milch"]
  },
  {
    id: "lahmacun-doener",
    number: "87",
    categoryId: "pide",
    name: "Lahmacun mit Dönerfleisch",
    description: "Mit Dönerfleisch, Salat und Soße.",
    price: 8.5,
    imageGradient: "from-amber-600 to-red-700",
    tags: ["Gerollt"],
    options: [...sauceOptions, ...extraOptions],
    allergens: ["Gluten", "Milch"]
  },
  {
    id: "chicken-nuggets",
    number: "24",
    categoryId: "snacks",
    name: "Chicken Nuggets",
    description: "8 Stück, auf Wunsch mit Pommes und Salat.",
    price: 8,
    imageGradient: "from-yellow-500 to-orange-600",
    tags: ["Snack"],
    options: [
      { id: "mit-pommes", name: "Mit Pommes", price: 2 },
      { id: "mit-salat", name: "Mit Salat", price: 2.5 }
    ],
    allergens: ["Gluten"]
  },
  {
    id: "pommes",
    number: "27",
    categoryId: "snacks",
    name: "Pommes Frites",
    description: "Knusprige Pommes als Beilage oder Snack.",
    price: 4,
    imageGradient: "from-yellow-400 to-orange-500",
    tags: ["Vegetarisch"],
    vegetarian: true,
    options: [
      { id: "ketchup", name: "Ketchup", price: 0.5 },
      { id: "mayo", name: "Mayonnaise", price: 0.5 }
    ]
  },
  {
    id: "weinblaetter",
    number: "96",
    categoryId: "snacks",
    name: "Gefüllte Weinblätter",
    description: "9 Stück, gefüllt mit Reis in Olivenöl.",
    price: 8,
    imageGradient: "from-green-700 to-lime-600",
    tags: ["Vegetarisch"],
    vegetarian: true
  },
  {
    id: "mira-salat",
    number: "125",
    categoryId: "salate",
    name: "Mira Salat",
    description: "Mixsalat mit Tomaten, Gurken, Rotkraut, Zwiebeln, Weichkäse und Dönerfleisch.",
    price: 10,
    imageGradient: "from-emerald-700 to-orange-500",
    tags: ["Frisch"],
    options: sauceOptions,
    allergens: ["Milch"]
  },
  {
    id: "bauernsalat",
    number: "120",
    categoryId: "salate",
    name: "Bauernsalat",
    description: "Mit Mixsalat, Tomaten, Gurken, Weichkäse und Weißkraut.",
    price: 8,
    imageGradient: "from-green-600 to-red-500",
    tags: ["Vegetarisch"],
    vegetarian: true,
    options: sauceOptions,
    allergens: ["Milch"]
  },
  {
    id: "coca-cola",
    categoryId: "getraenke",
    name: "Coca-Cola 0,5 l",
    description: "Erfrischungsgetränk, gekühlt.",
    price: 2.5,
    imageGradient: "from-red-800 to-stone-950",
    tags: ["Kaltgetränk"],
    additives: ["koffeinhaltig", "mit Farbstoff"]
  },
  {
    id: "ayran",
    categoryId: "getraenke",
    name: "Ayran 0,2 l",
    description: "Traditionelles Joghurtgetränk.",
    price: 2,
    imageGradient: "from-slate-100 to-sky-400",
    tags: ["Kaltgetränk"],
    allergens: ["Milch"]
  },
  {
    id: "bitburger",
    categoryId: "getraenke",
    name: "Bitburger 0,33 l",
    description: "Alkoholisches Biergetränk. Abgabe nur an Personen ab 16 Jahren.",
    price: 2.5,
    imageGradient: "from-yellow-700 to-stone-900",
    tags: ["Alkohol"],
    ageRestricted: true,
    allergens: ["Gerste"]
  }
];

export const deliveryZones: DeliveryZone[] = [
  {
    name: "Maikammer",
    postalCodes: ["67487"],
    minimumOrder: 15,
    deliveryFee: 2.5,
    freeDeliveryFrom: 35,
    estimatedTime: "30 - 45 Min."
  },
  {
    name: "Kirrweiler und St. Martin",
    postalCodes: ["67489", "67487"],
    minimumOrder: 20,
    deliveryFee: 3.5,
    freeDeliveryFrom: 45,
    estimatedTime: "40 - 55 Min."
  },
  {
    name: "Edenkoben Umgebung",
    postalCodes: ["67480"],
    minimumOrder: 25,
    deliveryFee: 4.5,
    freeDeliveryFrom: 55,
    estimatedTime: "45 - 60 Min."
  }
];

export const paymentMethods = [
  "PayPal",
  "Kreditkarte",
  "Apple Pay",
  "Google Pay",
  "Barzahlung bei Lieferung/Abholung"
];

export const coupons = [
  {
    code: "MIRA10",
    label: "10 % Rabatt ab 25 EUR Bestellwert",
    minimumOrder: 25,
    percent: 10
  }
];

export const featuredProducts = products.filter((product) => product.popular).slice(0, 4);

export function formatPrice(value: number) {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR"
  }).format(value);
}

export function getProductsByCategory(categoryId: string) {
  return products.filter((product) => product.categoryId === categoryId);
}
