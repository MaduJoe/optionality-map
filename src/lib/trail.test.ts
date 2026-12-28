import { expect, it } from 'vitest'
import { TRAIL, trailDots } from './trail'

it('한 달에 점 하나를 찍는다', () => {
  for (const months of [1, 5, 12, 13, 202, 599]) {
    const dots = trailDots({ kind: 'later', months })
    expect(dots).toHaveLength(months)
    for (const d of dots) {
      expect(d.x).toBeGreaterThan(0)
      expect(d.x).toBeLessThan(TRAIL.width)
      expect(d.y).toBeGreaterThan(20)
      expect(d.y).toBeLessThan(TRAIL.base + 1)
    }
  }
})

it('이미 도착했으면 길이 없고, 50년이 넘으면 그림 밖으로 나간다', () => {
  expect(trailDots({ kind: 'reached' })).toEqual([])
  expect(trailDots({ kind: 'far' }).at(-1)!.y).toBeLessThan(0)
})
