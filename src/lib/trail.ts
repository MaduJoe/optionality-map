import type { Outcome } from './calc'

export const TRAIL = { width: 320, height: 270, base: 236 }

export interface Dot {
  x: number
  y: number
  r: number
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/**
 * 오늘(왼쪽 아래)에서 목적지(위)까지 가는 길. 점 하나가 한 달, 큰 점이 1년이다.
 * 오래 걸릴수록 굽이가 늘고, 멀어질수록 폭과 점이 작아진다.
 */
export function trailDots(outcome: Outcome): Dot[] {
  if (outcome.kind === 'empty' || outcome.kind === 'reached') return []
  const far = outcome.kind === 'far'
  const months = far ? 600 : outcome.months
  const reach = Math.min(1, months / 120)
  // 50년이 넘으면 길이 그림 위로 빠져나간다
  const climb = far ? TRAIL.base + 20 : lerp(50, 192, reach)
  const bends = Math.min(9, Math.max(1, Math.round(months / 30)))
  const endSwing = lerp(1, 0.3, reach)

  const path = Array.from({ length: bends * 1000 + 1 }, (_, i) => {
    const p = i / (bends * 1000)
    return {
      x: TRAIL.width / 2 - 140 * lerp(1, endSwing, p) * Math.cos(Math.PI * bends * p),
      y: TRAIL.base - climb * (1 - (1 - p) ** 1.35),
    }
  })
  const lengths = [0]
  for (let i = 1; i < path.length; i++) {
    lengths.push(lengths[i - 1] + Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y))
  }
  const total = lengths[lengths.length - 1]
  const radius = Math.min(3, Math.max(1.1, (total / months) * 0.26))

  // 길을 따라 같은 간격으로 한 달에 하나씩
  let i = 0
  return Array.from({ length: months }, (_, k) => {
    const distance = (total * (k + 1)) / months
    while (i < path.length - 1 && lengths[i] < distance - 1e-6) i++
    const isYear = (k + 1) % 12 === 0
    return { ...path[i], r: radius * (isYear ? 2 : 1) * lerp(1, 0.7, (k + 1) / months) }
  })
}
