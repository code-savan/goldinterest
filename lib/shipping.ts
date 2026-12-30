/** How the shop describes where it delivers. */
export const SHIPS_TO = "United States, UK, Canada and the rest of the world";

/** One source for every delivery statement on the site. */
export const SHIPPING = {
  cost: "Free shipping on every order",
  production: "2 to 5 business days",
  zones: [
    { name: "United States", fashion: "3 to 4 business days", decor: "6 to 12 business days" },
    { name: "UK, Canada and rest of world", fashion: "5 to 20 business days", decor: "6 to 12 business days" },
    { name: "European Union", fashion: "5 to 20 business days", decor: "3 to 5 business days" },
  ],
  countries: ["United States", "United Kingdom", "Canada", "Austria", "Belgium", "France", "Germany", "Ireland", "Italy", "Netherlands", "Portugal", "Spain", "Other"],
} as const;
