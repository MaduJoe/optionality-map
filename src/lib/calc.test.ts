import { describe, expect, it } from 'vitest'
import { chartYears, findOutcome, monthlyBalances, targetAmount } from './calc'
import { formatDate, formatDuration, formatMoney } from './format'

const base = { assets: 3000, monthlySaving: 150, annualRate: 6 }

describe('목표 금액', () => {
  it('모드별로 계산한다', () => {
    expect(targetAmount('year', 200)).toBe(2400)
    expect(targetAmount('full', 200)).toBe(60000)
    expect(targetAmount('full', 180)).toBe(54000)
  })
})

describe('도달 시점', () => {
  it('기본값은 공식으로 구한 값과 같은 202개월이다', () => {
    const r = 0.06 / 12
    const n = Math.ceil(Math.log((60000 * r + 150) / (3000 * r + 150)) / Math.log(1 + r))
    expect(n).toBe(202)
    expect(findOutcome(base, 60000)).toEqual({ kind: 'later', months: n })
  })
  it('이미 달성했거나 목표와 같으면 reached', () => {
    expect(findOutcome(base, 2400).kind).toBe('reached')
    expect(findOutcome(base, 3000).kind).toBe('reached')
  })
  it('50년 경계: 599개월은 날짜, 600개월은 far', () => {
    const plan = { assets: 0, monthlySaving: 1, annualRate: 0 }
    expect(findOutcome(plan, 599)).toEqual({ kind: 'later', months: 599 })
    expect(findOutcome(plan, 600).kind).toBe('far')
  })
  it('자산과 저축이 0이면 far, 생활비가 0이면 empty', () => {
    expect(findOutcome({ assets: 0, monthlySaving: 0, annualRate: 6 }, 2400).kind).toBe('far')
    expect(findOutcome(base, 0).kind).toBe('empty')
  })
  it('월 복리로 불어난다', () => {
    expect(monthlyBalances({ assets: 1000, monthlySaving: 0, annualRate: 12 }, 12)[12]).toBeCloseTo(1126.825, 2)
  })
  it('차트 기간은 3년에서 50년 사이다', () => {
    expect(chartYears({ kind: 'later', months: 2 })).toBe(3)
    expect(chartYears({ kind: 'later', months: 599 })).toBe(50)
  })
})

describe('표기', () => {
  it('금액', () => {
    expect(formatMoney(2400)).toBe('2,400만 원')
    expect(formatMoney(60000)).toBe('6억 원')
    expect(formatMoney(9999.6)).toBe('1억 원')
    expect(formatMoney(12345)).toBe('1억 2,345만 원')
  })
  it('날짜와 기간', () => {
    expect(formatDate(new Date(2026, 11, 31), 2)).toBe('2027년 2월')
    expect(formatDuration(201)).toBe('16년 9개월')
    expect(formatDuration(24)).toBe('2년')
    expect(formatDuration(5)).toBe('5개월')
  })
})
