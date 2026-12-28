// Regenerates src/data/countries.json: node scripts/build-countries.mjs
import { writeFile } from "node:fs/promises";

const COUNTRIES = "https://unpkg.com/world-countries@5.1.0/countries.json";
const POPULATION =
  "https://api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL?format=json&per_page=400&mrnev=1";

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
    name: c.name.common,
    capital: c.cca3 === "HKG" ? "Hong Kong" : c.capital.join(", "),
    population: people.get(c.cca3 === "UNK" ? "XKX" : c.cca3) ?? null,
  };
}
await writeFile(
  new URL("../src/data/countries.json", import.meta.url),
  JSON.stringify(out, null, 1) + "\n",
);
console.log(Object.keys(out).length, "countries");
