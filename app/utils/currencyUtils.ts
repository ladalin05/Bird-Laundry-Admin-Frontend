const parseAmount = (value: number | string): number => {
  if (typeof value === 'number') return value
  const cleaned = value.replace(/[^0-9.-]+/g, '')
  const parsed = Number(cleaned)
  return isNaN(parsed) ? 0 : parsed
}

export const formatUSD = (value: number | string): string => {
  const amount = parseAmount(value)
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

export const formatUSDCompact = (value: number | string): string => {
  const amount = parseAmount(value)
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(amount)
}

// Keep as alias so existing imports of formatKHR don't break
export const formatKHR = formatUSD
