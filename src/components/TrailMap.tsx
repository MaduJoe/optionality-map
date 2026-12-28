import type { Outcome } from '../lib/calc'
import { TRAIL, trailDots } from '../lib/trail'

interface Props {
  outcome: Outcome
  city: string
  className?: string
}

const START = { x: 20, y: TRAIL.base }

export function TrailMap({ outcome, city, className = '' }: Props) {
  const dots = trailDots(outcome)
  const end = outcome.kind === 'later' ? dots[dots.length - 1] : null
  const here = outcome.kind === 'reached'
  // 목적지가 가장자리에 있으면 도시 이름을 안쪽으로 편다
  const side = !end ? 'middle' : end.x > 215 ? 'end' : end.x < 105 ? 'start' : 'middle'

  const label = {
    empty: '아직 길이 없는 지도',
    reached: `오늘 이미 ${city}에 닿아 있는 지도`,
    later: `오늘부터 ${city}까지 한 달에 점 하나씩, 점 ${dots.length}개로 이어진 길`,
    far: `${city}까지 50년 넘게 이어져 지도 밖으로 나가는 길`,
  }[outcome.kind]

  return (
    <svg
      viewBox={`0 0 ${TRAIL.width} ${TRAIL.height}`}
      preserveAspectRatio="xMidYMax meet"
      role="img"
      aria-label={label}
      fill="#FAF9F6"
      className={className}
    >
      {dots.map((d, i) => (
        <circle key={i} cx={d.x.toFixed(1)} cy={d.y.toFixed(1)} r={d.r.toFixed(2)} />
      ))}
      {here ? (
        <>
          <circle cx={TRAIL.width / 2} cy={118} r={30} />
          <text x={TRAIL.width / 2} y={180} fontSize={20} fontWeight={700} textAnchor="middle">
            {city}
          </text>
        </>
      ) : (
        <>
          <circle cx={START.x} cy={START.y} r={7} />
          <text x={START.x - 7} y={TRAIL.height - 8} fontSize={14}>
            오늘
          </text>
        </>
      )}
      {dots.length > 0 && (
        <text x={TRAIL.width - 12} y={TRAIL.height - 8} fontSize={14} textAnchor="end">
          작은 점은 한 달, 큰 점은 1년
        </text>
      )}
      {end && (
        <>
          <circle cx={end.x} cy={end.y} r={8} stroke="#4A6B5D" strokeWidth={3} />
          <text
            x={side === 'end' ? end.x + 10 : side === 'start' ? end.x - 10 : end.x}
            y={end.y - 17}
            fontSize={17}
            fontWeight={700}
            textAnchor={side}
          >
            {city}
          </text>
        </>
      )}
    </svg>
  )
}
