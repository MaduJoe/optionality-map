import { useEffect, useRef, useState } from 'react'
import { GiftCard } from './components/GiftCard'
import { GrowthChart } from './components/GrowthChart'
import { InputPanel, type Inputs } from './components/InputPanel'
import { CITIES, DEFAULTS, FAR_CARD_LINE, MODES, UNNAMED_CITY } from './content'
import { chartYears, findOutcome, monthlyBalances, targetAmount, type Outcome } from './lib/calc'
import { formatDate, formatDuration } from './lib/format'

const initialInputs: Inputs = {
  ...DEFAULTS,
  customName: '',
  monthlyCost: CITIES.find((c) => c.id === DEFAULTS.city)?.monthlyCost ?? 0,
}

function describe(outcome: Outcome, today: Date): { headline: string; detail: string } {
  switch (outcome.kind) {
    case 'empty':
      return { headline: '월 생활비를 적어주세요', detail: '한 달에 얼마면 지낼 수 있을지, 어림잡아도 괜찮아요.' }
    case 'reached':
      return { headline: '지금 당장 떠날 수 있어요!', detail: '' }
    case 'far':
      return {
        headline: '조금씩 속도를 올려볼까요?',
        detail: '지금 속도로는 50년 넘게 걸려요. 월 저축액이나 생활비를 조금 바꿔보세요.',
      }
    case 'later':
      return { headline: formatDate(today, outcome.months), detail: `${formatDuration(outcome.months)} 뒤` }
  }
}

export default function App() {
  const [inputs, setInputs] = useState(initialInputs)
  const [today] = useState(() => new Date())
  const [resultSeen, setResultSeen] = useState(true)
  const result = useRef<HTMLDivElement>(null)

  const target = targetAmount(inputs.mode, inputs.monthlyCost)
  const outcome = findOutcome(inputs, target)
  const balances = monthlyBalances(inputs, chartYears(outcome) * 12)
  const { headline, detail } = describe(outcome, today)

  const city =
    CITIES.find((c) => c.id === inputs.city)?.name ?? (inputs.customName.trim() || UNNAMED_CITY)
  const mode = MODES[inputs.mode]
  const caption = `당신이 ${city}에서 ${mode.label}${mode.particle} 선택할 수 있는 날`

  // 결과가 아직 화면 아래에 있을 때만 하단에 요약을 띄운다
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      setResultSeen(entry.isIntersecting || entry.boundingClientRect.top < 0),
    )
    observer.observe(result.current!)
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <main className="mx-auto max-w-lg px-6 pt-12 pb-28 lg:max-w-5xl lg:pt-20">
        <header>
          <h1 className="text-base font-semibold text-sage">나의 선택권 지도</h1>
          <p className="mt-3 text-2xl leading-snug font-semibold">
            언제든 떠날 수 있다면,
            <br />
            오늘이 조금 가벼워질지도 몰라요.
          </p>
        </header>

        <div className="mt-12 grid gap-16 lg:grid-cols-2 lg:gap-24">
          <InputPanel inputs={inputs} onChange={(patch) => setInputs((prev) => ({ ...prev, ...patch }))} />

          <div className="min-w-0 space-y-16">
            <section aria-label="결과">
              <div ref={result} aria-live="polite">
                <p className="text-lg leading-relaxed text-balance">{caption}</p>
                <p
                  className={`mt-2 leading-tight font-bold tracking-tight text-sage ${
                    outcome.kind === 'later' ? 'text-[clamp(2.5rem,12vw,3.5rem)]' : 'text-[clamp(1.75rem,8vw,2.5rem)]'
                  }`}
                >
                  {headline}
                </p>
                {detail && (
                  <p className={outcome.kind === 'later' ? 'mt-1 text-2xl font-semibold' : 'mt-3 text-base text-soft'}>
                    {detail}
                  </p>
                )}
              </div>
              {outcome.kind !== 'empty' && (
                <div className="mt-10">
                  <GrowthChart
                    balances={balances}
                    target={target}
                    goalMonth={outcome.kind === 'later' ? outcome.months : null}
                    startYear={today.getFullYear()}
                  />
                  <p className="text-sm text-soft">물가와 세금은 반영하지 않은 어림값이에요.</p>
                </div>
              )}
            </section>

            {outcome.kind !== 'empty' && (
              <GiftCard
                caption={caption}
                headline={outcome.kind === 'far' ? FAR_CARD_LINE : headline}
                detail={outcome.kind === 'later' ? detail : ''}
                balances={balances}
              />
            )}
          </div>
        </div>
      </main>

      {!resultSeen && (
        <button
          type="button"
          onClick={() =>
            result.current?.scrollIntoView({
              block: 'center',
              behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
            })
          }
          className="fixed inset-x-0 bottom-0 flex items-baseline justify-between gap-4 bg-sage px-6 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] text-left text-paper lg:hidden"
        >
          <span className="truncate text-lg font-semibold">{headline}</span>
          <span className="shrink-0 text-base">{outcome.kind === 'later' ? detail : '결과 보기'}</span>
        </button>
      )}
    </>
  )
}
