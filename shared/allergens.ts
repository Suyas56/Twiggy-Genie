const synonyms = {
  dairy: ['milk'], egg: ['eggs'], gluten: [], peanut: ['peanuts', 'groundnut', 'groundnuts'],
  shellfish: [], soy: ['soya'], tree_nut: ['tree_nuts']
};
const names = new Map<string, string>();
for (const [label, variants] of Object.entries(synonyms)) {
  for (const spelling of variants) names.set(spelling, label);
}

export function isKnownAllergen(label: string) {
  return Object.hasOwn(synonyms, label);
}

export function canonicalAllergen(raw: string) {
  const normalized = raw.toLowerCase().trim().replace(/[- ]+/g, '_');
  return names.get(normalized) ?? normalized;
}
