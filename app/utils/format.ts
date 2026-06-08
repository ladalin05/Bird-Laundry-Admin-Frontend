/**
 * Format a date string or Date object to a readable string
 * @param date - Date to format
 * @param format - Format style (default: 'dd MMM yyyy')
 */
export const formatDate = (date: string | Date, formatStr: string = 'dd MMM yyyy') => {
    if (!date) return ''
    const d = new Date(date)
    if (isNaN(d.getTime())) return ''

    const day = String(d.getDate()).padStart(2, '0')
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const month = months[d.getMonth()]
    const year = d.getFullYear()

    if (formatStr === 'dd MMM yyyy') {
        return `${day} ${month} ${year}`
    }

    return d.toLocaleDateString()
}

/**
 * Format a number as a currency string
 * @param amount - Number to format
 * @param locale - Locale to use (default: 'en-US')
 */
export const formatCurrency = (amount: number, locale: string = 'en-US') => {
    return new Intl.NumberFormat(locale, {
        minimumFractionDigits: 0,
        maximumFractionDigits: 4,
    }).format(amount)
}
