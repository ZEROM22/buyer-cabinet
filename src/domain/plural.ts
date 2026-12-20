const rules = new Intl.PluralRules('ru-RU')

/** Russian noun forms: one — 1, 21; few — 2–4, 22–24; many — 0, 5–20, 25… */
export interface RuForms {
  one: string
  few: string
  many: string
}

export function pluralRu(count: number, forms: RuForms): string {
  const category = rules.select(count)
  if (category === 'one') return forms.one
  if (category === 'few') return forms.few
  return forms.many
}

/** Nominative: «1 позиция», «2 позиции», «5 позиций». */
export const POSITION: RuForms = { one: 'позиция', few: 'позиции', many: 'позиций' }

/** Genitive after «из»: «из 1 позиции», «из 10 позиций». */
export const POSITION_GENITIVE: RuForms = { one: 'позиции', few: 'позиций', many: 'позиций' }

/** «9 позиций» with a non-breaking space. */
export function countOf(count: number, forms: RuForms): string {
  return `${count}\u00a0${pluralRu(count, forms)}`
}
