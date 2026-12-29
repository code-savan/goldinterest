/** One source for every delivery statement on the site. */
export const SHIPPING = {
  cost: "Free shipping on every order",
  production: "2 to 5 business days",
  zones: [
    { name: "United States", fashion: "3 to 4 business days", decor: "6 to 12 business days" },
    { name: "Spain and the EU", fashion: "5 to 20 business days", decor: "3 to 5 business days" },
    { name: "UK and rest of world", fashion: "5 to 20 business days", decor: "6 to 12 business days" },
  ],
  countries: ["United States", "Spain", "France", "Germany", "Italy", "Portugal", "Netherlands", "Belgium", "Ireland", "Austria", "United Kingdom", "Canada", "Other"],
} as const;
