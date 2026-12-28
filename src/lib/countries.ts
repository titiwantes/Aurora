import data from '@/data/countries.json'

export interface Country {
  name: string
  capital: string
  population: number | null
}

const COUNTRIES = data as Record<string, Country>

// Map areas missing from the dataset
const NAMES: Record<string, string> = {
  Somaliland: 'Somaliland',
  'N. Cyprus': 'Chypre du Nord',
  'Indian Ocean Ter.': "Territoires de l'océan Indien",
  'Siachen Glacier': 'Glacier de Siachen',
}

export function findCountry(id: string): Partial<Country> & { name: string } {
  return COUNTRIES[id] ?? { name: NAMES[id] ?? id }
}
