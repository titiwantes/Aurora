import data from '@/data/countries.json'

export interface Country {
  name: string
  capital: string
  population: number | null
}

const COUNTRIES = data as Record<string, Country>

// Map areas missing from the dataset
const NAMES: Record<string, string> = {
  'N. Cyprus': 'Northern Cyprus',
  'Indian Ocean Ter.': 'Indian Ocean Territories',
  'Siachen Glacier': 'Siachen Glacier',
}

export function findCountry(id: string): Partial<Country> & { name: string } {
  return COUNTRIES[id] ?? { name: NAMES[id] ?? id }
}
