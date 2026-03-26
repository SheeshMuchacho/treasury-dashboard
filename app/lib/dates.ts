type DateRange = { from: string; to: string }

export function inRange(date: string, from: string, to: string) {
  const t = new Date(date).getTime()
  return t >= new Date(from).getTime() && t <= new Date(to).getTime()
}

export type { DateRange }
