/** "1 серіал", "2 серіали", "5 серіалів" (Ukrainian plural rules). */
export function formatShowCount(count: number): string {
  const mod10 = count % 10
  const mod100 = count % 100
  let word = 'серіалів'
  if (mod10 === 1 && mod100 !== 11) word = 'серіал'
  else if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) word = 'серіали'
  return `${count} ${word}`
}
