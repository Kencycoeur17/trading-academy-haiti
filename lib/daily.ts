// Calendar days in Haiti, including the change to and from daylight saving time.
export function dailyPractice(now: Date) {
  const local = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'America/Port-au-Prince',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
  const day = Math.floor(Date.parse(local + 'T00:00:00Z') / 86400000)
  const first = day % 24
  return { local, ids: [first, (first + 10) % 24, 24 + first, 24 + ((first + 14) % 24)] }
}
