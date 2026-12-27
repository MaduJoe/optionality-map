import type { ModeId } from '../content'

/** 금액 단위는 모두 만 원 */
export const MAX_MONTHS = 50 * 12
const SAFE_WITHDRAWAL_RATE = 0.04

export type Outcome =
  | { kind: 'empty' } // 생활비가 아직 없음
  | { kind: 'reached' }
  | { kind: 'later'; months: number }
  | { kind: 'far' } // 50년 이상

export interface Plan {
  assets: number
  monthlySaving: number
  annualRate: number
}

export function targetAmount(mode: ModeId, monthlyCost: number): number {
  const yearly = monthlyCost * 12
  return mode === 'year' ? yearly : Math.round(yearly / SAFE_WITHDRAWAL_RATE)
}

/** 월 복리: 매달 이자가 붙은 뒤 월말에 저축액을 더한다. 0번째 값은 현재 자산. */
export function monthlyBalances(plan: Plan, months: number): number[] {
  const rate = plan.annualRate / 100 / 12
  const balances = [plan.assets]
  for (let m = 1; m <= months; m++) {
    balances.push(balances[m - 1] * (1 + rate) + plan.monthlySaving)
  }
  return balances
}

export function findOutcome(plan: Plan, target: number): Outcome {
  if (target <= 0) return { kind: 'empty' }
  const months = monthlyBalances(plan, MAX_MONTHS - 1).findIndex((b) => b >= target)
  if (months === 0) return { kind: 'reached' }
  return months === -1 ? { kind: 'far' } : { kind: 'later', months }
}

/** 차트에 그릴 기간(년). 도착한 뒤 1년을 더 보여준다. */
export function chartYears(outcome: Outcome): number {
  if (outcome.kind === 'far') return 50
  if (outcome.kind === 'later') return Math.min(50, Math.max(3, Math.ceil(outcome.months / 12) + 1))
  return 5
}
