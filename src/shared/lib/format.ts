export const formatPrice = (value: number) => `${value.toLocaleString('ru-RU')} ₽`

/** plural(5, ['билет', 'билета', 'билетов']) → «билетов» */
export const plural = (value: number, forms: [string, string, string]) => {
  const lastDigit = value % 10
  const lastTwoDigits = value % 100
  if (lastDigit === 1 && lastTwoDigits !== 11) return forms[0]
  if (lastDigit >= 2 && lastDigit <= 4 && (lastTwoDigits < 10 || lastTwoDigits >= 20)) return forms[1]
  return forms[2]
}

export const isEmail = (email: string) => /^\S+@\S+\.\S+$/.test(email)
