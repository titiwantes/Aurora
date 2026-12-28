// Regenerates src/data/countries.json: node scripts/build-countries.mjs
import { writeFile } from "node:fs/promises";

const COUNTRIES = "https://unpkg.com/world-countries@5.1.0/countries.json";
const POPULATION =
  "https://api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL?format=json&per_page=400&mrnev=1";

const CAPITALS = {
  AFG: "Kaboul",
  ALB: "Tirana",
  AND: "Andorre-la-Vieille",
  ARE: "Abou Dabi",
  ARM: "Erevan",
  ATG: "Saint John's",
  AUT: "Vienne",
  AZE: "Bakou",
  BEL: "Bruxelles",
  BGD: "Dacca",
  BRB: "Bridgetown",
  BTN: "Thimphou",
  CHE: "Berne",
  CHN: "Pékin",
  CRI: "San José",
  CUB: "La Havane",
  CYP: "Nicosie",
  CZE: "Prague",
  DNK: "Copenhague",
  DOM: "Saint-Domingue",
  DZA: "Alger",
  EGY: "Le Caire",
  ESH: "Laâyoune",
  ETH: "Addis-Abeba",
  GBR: "Londres",
  GEO: "Tbilissi",
  GRC: "Athènes",
  GTM: "Guatemala",
  GUM: "Hagåtña",
  HKG: "Hong Kong",
  IND: "New Delhi",
  IRN: "Téhéran",
  IRQ: "Bagdad",
  ISR: "Jérusalem",
  ITA: "Rome",
  JOR: "Amman",
  KGZ: "Bichkek",
  KOR: "Séoul",
  KWT: "Koweït",
  LBN: "Beyrouth",
  LBY: "Tripoli",
  MDA: "Chișinău",
  MDG: "Antananarivo",
  MEX: "Mexico",
  MLT: "La Valette",
  MMR: "Naypyidaw",
  MNG: "Oulan-Bator",
  NPL: "Katmandou",
  OMN: "Mascate",
  PAN: "Panama",
  PHL: "Manille",
  POL: "Varsovie",
  PRT: "Lisbonne",
  ROU: "Bucarest",
  RUS: "Moscou",
  SAU: "Riyad",
  SGP: "Singapour",
  SMR: "Saint-Marin",
  SOM: "Mogadiscio",
  SYR: "Damas",
  TCD: "N'Djaména",
  THA: "Bangkok",
  TJK: "Douchanbé",
  TKM: "Achgabat",
  TTO: "Port-d'Espagne",
  UKR: "Kiev",
  USA: "Washington",
  UZB: "Tachkent",
  VAT: "Cité du Vatican",
  VNM: "Hanoï",
  VUT: "Port-Vila",
  YEM: "Sanaa",
  ZAF: "Pretoria, Le Cap, Bloemfontein",
};

const get = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
};

const [countries, [, population]] = await Promise.all([
  get(COUNTRIES),
  get(POPULATION),
]);
const people = new Map(population.map((p) => [p.countryiso3code, p.value]));

const out = {};
for (const c of countries) {
  // Kosovo has no ISO number
  out[c.ccn3 || (c.cca3 === "UNK" ? "Kosovo" : c.cca3)] = {
    name: c.translations.fra?.common ?? c.name.common,
    capital: CAPITALS[c.cca3] ?? c.capital.join(", "),
    population: people.get(c.cca3 === "UNK" ? "XKX" : c.cca3) ?? null,
  };
}
await writeFile(
  new URL("../src/data/countries.json", import.meta.url),
  JSON.stringify(out, null, 1) + "\n",
);
console.log(Object.keys(out).length, "countries");
