export function formatMoney(manwon: number): string {
  const n = Math.round(manwon)
  const eok = Math.floor(n / 10000)
  const man = n % 10000
  if (eok === 0) return `${man.toLocaleString('ko-KR')}만 원`
  if (man === 0) return `${eok.toLocaleString('ko-KR')}억 원`
  return `${eok.toLocaleString('ko-KR')}억 ${man.toLocaleString('ko-KR')}만 원`
}

export function formatDate(from: Date, months: number): string {
  const d = new Date(from.getFullYear(), from.getMonth() + months, 1)
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월`
}

export function formatDuration(months: number): string {
  const y = Math.floor(months / 12)
  const m = months % 12
  return [y > 0 && `${y}년`, m > 0 && `${m}개월`].filter(Boolean).join(' ')
}
