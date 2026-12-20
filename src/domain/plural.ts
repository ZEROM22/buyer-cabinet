const rules = new Intl.PluralRules('ru-RU')

export interface Forms {
  one: string
  few: string
  many: string
}

/** «1 позиция», «2 позиции», «5 позиций». */
export const POSITION: Forms = { one: 'позиция', few: 'позиции', many: 'позиций' }

/** After «из»: «из 1 позиции», «из 10 позиций». */
export const OF_POSITIONS: Forms = { one: 'позиции', few: 'позиций', many: 'позиций' }

export function plural(count: number, forms: Forms): string {
  const category = rules.select(count)
  return category === 'one' ? forms.one : category === 'few' ? forms.few : forms.many
}

/** «4 позиции» with a non-breaking space. */
export function countOf(count: number, forms: Forms): string {
  return `${count}\u00a0${plural(count, forms)}`
}
