/* NBC greases, pack sizes and handling advice from the NBC Product Range Book (February 2023). */

export interface GreasePack {
  /** net weight in kilograms, used to draw the pack to scale */
  kg: number
  label: string
  /** packs in one box */
  box: number
}

export interface Grease {
  id: string
  name: string
  base: string
  text: string
  points: string[]
  packs: GreasePack[]
}

export const greases: Grease[] = [
  {
    id: 'ap3',
    name: 'NBC AP3 Grease',
    base: 'Lithium base · NLGI grade 3',
    text: 'For ball and roller bearings in vehicles, electric motors, pumps and general industrial use.',
    points: [
      'Thermal and structural stability for automotive applications',
      'Corrosion inhibitors and oxidation additives for water resistance and protection',
      'Smooth, buttery structure with good viscosity',
      'Long life and low friction, with quieter running',
    ],
    packs: [
      { kg: 0.1, label: '100 g', box: 120 },
      { kg: 0.2, label: '200 g', box: 60 },
      { kg: 0.5, label: '500 g', box: 24 },
      { kg: 1, label: '1 kg', box: 12 },
      { kg: 2, label: '2 kg', box: 6 },
      { kg: 3, label: '3 kg', box: 4 },
      { kg: 5, label: '5 kg', box: 2 },
      { kg: 7, label: '7 kg', box: 1 },
      { kg: 20, label: '20 kg', box: 1 },
      { kg: 180, label: '180 kg', box: 1 },
    ],
  },
  {
    id: 'gel',
    name: 'NBC Gel Grease',
    base: 'Multipurpose gel grease',
    text: 'For light and heavy commercial bearing applications, and as a multipurpose grease across industries.',
    points: [
      'Made from oils suited to light and heavy commercial bearing applications',
      'Thermal stability and high resistance to oxidation in demanding conditions',
      'Resists water and protects against rust and corrosion',
      'Holds its structure in service',
    ],
    packs: [
      { kg: 0.1, label: '100 g', box: 120 },
      { kg: 0.2, label: '200 g', box: 60 },
      { kg: 0.5, label: '500 g', box: 24 },
      { kg: 1, label: '1 kg', box: 12 },
      { kg: 2, label: '2 kg', box: 6 },
      { kg: 3, label: '3 kg', box: 4 },
      { kg: 5, label: '5 kg', box: 2 },
      { kg: 7, label: '7 kg', box: 2 },
      { kg: 10, label: '10 kg', box: 1 },
      { kg: 18, label: '18 kg', box: 1 },
      { kg: 180, label: '180 kg', box: 1 },
    ],
  },
]

export const greaseHandling = [
  { title: 'Store it clean and dry', text: 'Keep the packs in a clean, dry area.' },
  { title: 'Keep it away from heat', text: 'Store grease away from heat and open flame.' },
  { title: 'Clean before you change', text: 'Clean the application area and remove all the old grease before changing to a new one.' },
]
