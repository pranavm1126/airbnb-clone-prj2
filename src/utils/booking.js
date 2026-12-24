export function isValidStay(checkIn, checkOut, now = new Date()) {
  const start = new Date(checkIn)
  const end = new Date(checkOut)
  const today = new Date(now)
  today.setUTCHours(0, 0, 0, 0)
  return (
    Number.isFinite(start.getTime()) &&
    Number.isFinite(end.getTime()) &&
    start >= today &&
    end > start
  )
}

export function countNights(checkIn, checkOut) {
  return Math.round((new Date(checkOut) - new Date(checkIn)) / 86_400_000)
}
