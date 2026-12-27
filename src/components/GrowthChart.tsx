import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { formatMoney } from '../lib/format'

interface Props {
  /** 월별 자산. 0번째가 오늘 */
  balances: number[]
  target: number
  /** 목표에 닿는 달 */
  goalMonth: number | null
  startYear: number
}

const HEIGHT = 240
const TOP = 28
const BASE = HEIGHT - 28
const PAD = 8

export function GrowthChart({ balances, target, goalMonth, startYear }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(340)
  const [picked, setPicked] = useState<number | null>(null)

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(box.current!)
    return () => observer.disconnect()
  }, [])

  const last = balances.length - 1
  const years = last / 12
  const max = Math.max(target, balances[last]) || 1
  const x = (month: number) => PAD + (month / last) * (width - PAD * 2)
  const y = (value: number) => BASE - (value / max) * (BASE - TOP)

  const line = balances.map((b, m) => `${m ? 'L' : 'M'}${x(m).toFixed(1)},${y(b).toFixed(1)}`).join('')
  const area = `${line}L${x(last)},${BASE}L${x(0)},${BASE}Z`

  const goalY = y(target)
  const startsAbove = balances[0] >= target
  // 곡선과 겹치지 않는 쪽에 목표 금액을 적는다
  const goalLabelY = startsAbove && BASE - goalY > 24 ? goalY + 18 : goalY - 9

  // 표가 화면을 벗어나는 기간이 남아 있을 수 있어 범위를 맞춘다
  const year = picked === null ? null : Math.min(picked, years)

  const pick = (e: PointerEvent<SVGSVGElement>) => {
    const left = e.currentTarget.getBoundingClientRect().left
    const ratio = (e.clientX - left - PAD) / (width - PAD * 2)
    setPicked(Math.max(0, Math.min(years, Math.round(ratio * years))))
  }

  return (
    <div>
      <p className="h-6 text-sm text-soft">
        {year === null ? (
          '그래프를 짚으면 그해의 자산이 보여요'
        ) : (
          <>
            {startYear + year}년 <strong className="font-semibold text-ink">{formatMoney(balances[year * 12])}</strong>
          </>
        )}
      </p>
      <div ref={box} className="mt-2">
        <svg
          width={width}
          height={HEIGHT}
          role="img"
          aria-label={`${startYear}년 ${formatMoney(balances[0])}에서 ${startYear + years}년 ${formatMoney(balances[last])}까지 자라는 자산 곡선. 목표는 ${formatMoney(target)}`}
          className="block touch-pan-y select-none"
          onPointerDown={pick}
          onPointerMove={pick}
          onPointerLeave={(e) => e.pointerType === 'mouse' && setPicked(null)}
        >
          <path d={area} className="fill-sage/10" />
          <line x1={PAD} x2={width - PAD} y1={BASE} y2={BASE} className="stroke-line" />
          {target > 0 && (
            <>
              <line
                x1={PAD}
                x2={width - PAD}
                y1={goalY}
                y2={goalY}
                strokeWidth={1.5}
                strokeDasharray="4 5"
                className="stroke-clay"
              />
              <text x={PAD} y={goalLabelY} fontSize={13} className="fill-ink">
                목표 {formatMoney(target)}
              </text>
            </>
          )}
          <path d={line} fill="none" strokeWidth={2.5} strokeLinejoin="round" className="stroke-sage" />
          {year !== null && (
            <>
              <line x1={x(year * 12)} x2={x(year * 12)} y1={TOP - 8} y2={BASE} className="stroke-soft/50" />
              <circle cx={x(year * 12)} cy={y(balances[year * 12])} r={5} strokeWidth={2} className="fill-sage stroke-paper" />
            </>
          )}
          {goalMonth !== null && (
            <circle cx={x(goalMonth)} cy={y(balances[goalMonth])} r={6} strokeWidth={2} className="fill-clay stroke-paper" />
          )}
          <text x={PAD} y={HEIGHT - 8} fontSize={13} className="fill-soft">
            {startYear}년
          </text>
          <text x={width - PAD} y={HEIGHT - 8} fontSize={13} textAnchor="end" className="fill-soft">
            {startYear + years}년
          </text>
        </svg>
      </div>
      <details className="mt-2 text-sm text-soft">
        <summary className="inline-block cursor-pointer py-3 underline underline-offset-4">연도별 금액 보기</summary>
        <table className="w-full">
          <thead className="sr-only">
            <tr>
              <th>연도</th>
              <th>자산</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: years + 1 }, (_, i) => (
              <tr key={i} className="border-b border-line">
                <td className="py-2">{startYear + i}년</td>
                <td className="py-2 text-right text-ink">{formatMoney(balances[i * 12])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  )
}
