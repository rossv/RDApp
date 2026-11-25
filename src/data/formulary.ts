export type Formula = {
  id: string
  name: string
  kcalPerMl: number
  proteinPerLiter: number
  carbohydratePerLiter: number
  waterPerLiter: number
}

// Adult enteral nutrition profiles. Protein, carbohydrate, and water use a
// 1,000 mL basis; energy density uses kcal/mL. See manufacturerReferences below.
export const formulas: readonly Formula[] = [
  {
    id: 'osmolite-1.2',
    name: 'Osmolite 1.2 Cal',
    kcalPerMl: 1.2,
    proteinPerLiter: 55.5,
    carbohydratePerLiter: 157.5,
    waterPerLiter: 820,
  },
  {
    id: 'jevity-1.2',
    name: 'Jevity 1.2 Cal',
    kcalPerMl: 1.2,
    proteinPerLiter: 55.5,
    carbohydratePerLiter: 169.4,
    waterPerLiter: 807,
  },
  {
    id: 'jevity-1.5',
    name: 'Jevity 1.5 Cal',
    kcalPerMl: 1.5,
    proteinPerLiter: 63.8,
    carbohydratePerLiter: 215.7,
    waterPerLiter: 760,
  },
  {
    id: 'glucerna-1.2',
    name: 'Glucerna 1.2 Cal',
    kcalPerMl: 1.2,
    proteinPerLiter: 60,
    carbohydratePerLiter: 114,
    waterPerLiter: 805,
  },
  {
    id: 'glucerna-1.5',
    name: 'Glucerna 1.5 Cal',
    kcalPerMl: 1.5,
    proteinPerLiter: 82.7,
    carbohydratePerLiter: 133,
    waterPerLiter: 759,
  },
  {
    id: 'twocal-hn',
    name: 'TwoCal HN',
    kcalPerMl: 2,
    proteinPerLiter: 83.5,
    carbohydratePerLiter: 218.6,
    waterPerLiter: 700,
  },
  {
    id: 'nepro',
    name: 'Nepro with CARBSTEADY',
    kcalPerMl: 1.8,
    proteinPerLiter: 81,
    carbohydratePerLiter: 160,
    waterPerLiter: 727,
  },
  {
    id: 'vital-af-1.2',
    name: 'Vital AF 1.2 Cal',
    kcalPerMl: 1.2,
    proteinPerLiter: 75,
    carbohydratePerLiter: 110.6,
    waterPerLiter: 811,
  },
  {
    id: 'vital-1.5',
    name: 'Vital 1.5 Cal',
    kcalPerMl: 1.5,
    proteinPerLiter: 67.5,
    carbohydratePerLiter: 187,
    waterPerLiter: 764,
  },
  {
    id: 'pivot-1.5',
    name: 'Pivot 1.5 Cal',
    kcalPerMl: 1.5,
    proteinPerLiter: 93.8,
    carbohydratePerLiter: 172.4,
    waterPerLiter: 750,
  },
  {
    id: 'vivonex-rtf',
    name: 'Vivonex RTF',
    kcalPerMl: 1,
    proteinPerLiter: 50,
    carbohydratePerLiter: 176,
    waterPerLiter: 848,
  },
]

// ProSource NoCarb provides 60 kcal, 15 g protein, and 0 g carbohydrate per
// 30 mL serving. Supplement volume and water are excluded from formula totals.
export const prosource = {
  name: 'Prosource NoCarb',
  kcalPerPacket: 60,
  proteinPerPacket: 15,
  carbohydratePerPacket: 0,
} as const

export const manufacturerReferences = [
  {
    label: 'Abbott Nutrition product reference',
    url: 'https://www.abbottnutrition.com/content/dam/an/abbottnutrition/pdf/product-guides/2025%20Abbott%20Nutrition%20Adult%20Product%20Reference.pdf',
  },
  {
    label: 'Nestlé Health Science product guide',
    url: 'https://www.nestlemedicalhub.com/sites/default/files/2026-05/2026%20Nestle%20Health%20Science%20Product%20Guide-compressed.pdf',
  },
  {
    label: 'Medtrition ProSource NoCarb product guide',
    url: 'https://www.medtrition.com/wp-content/uploads/2025/07/ProductGuide-ProSourceNocarb.pdf',
  },
] as const
