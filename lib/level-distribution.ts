export function levelDistribution(students: { levels: number[] }[]) {
  const counts = Array<number>(9).fill(0)
  for (const { levels } of students) {
    let next = 0
    while (next < 8 && levels.includes(next)) next++
    counts[next]++
  }
  return counts
}
