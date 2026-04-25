export const formatPrice = (price: number): string => {
   if (price === 0) return 'Free'
   return `$${price.toFixed(2)}`
}

export const calculateDiscountedPrice = (price: number, discount: number): number => {
  return price * (1 - discount / 100)
}

export const formatDiscountedPrice = (price: number, discount: number): string => {
  if (discount === 0) return formatPrice(price)
   const discounted = calculateDiscountedPrice(price, discount)
   return `$${discounted.toFixed(2)}`
}

export const getRatingColor = (rating: number): string => {
  if (rating >= 4.5) return 'text-green-600'
  if (rating >= 4.0) return 'text-yellow-600'
  if (rating >= 3.0) return 'text-orange-600'
  return 'text-red-600'
}

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
}

export const pluralize = (count: number, singular: string, plural: string): string => {
  return count === 1 ? singular : plural
}

export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}
