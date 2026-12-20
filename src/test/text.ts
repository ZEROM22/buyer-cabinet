/** Formatters use non-breaking spaces and word joiners; tests compare with plain text. */
export const plain = (text: string | null | undefined) => (text ?? '').replace(/[\u00a0\u202f]/g, ' ').replace(/\u2060/g, '')
