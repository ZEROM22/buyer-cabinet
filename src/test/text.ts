/** Intl and our formatters emit non-breaking spaces; tests compare against plain spaces. */
export function plain(text: string | null | undefined): string {
  return (text ?? '').replace(/[\u00a0\u202f]/g, ' ')
}
