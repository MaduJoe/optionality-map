import { useEffect, useRef, useState } from 'react'
import { GiftCard } from './components/GiftCard'
import { GrowthChart } from './components/GrowthChart'
import { InputPanel, type Inputs } from './components/InputPanel'
import { TrailMap } from './components/TrailMap'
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
  const [showBar, setShowBar] = useState(false)
  const result = useRef<HTMLDivElement>(null)
  const form = useRef<HTMLDivElement>(null)

  const target = targetAmount(inputs.mode, inputs.monthlyCost)
  const outcome = findOutcome(inputs, target)
  const balances = monthlyBalances(inputs, chartYears(outcome) * 12)
  const { headline, detail } = describe(outcome, today)

  const city =
    CITIES.find((c) => c.id === inputs.city)?.name ?? (inputs.customName.trim() || UNNAMED_CITY)
  const mode = MODES[inputs.mode]
  const caption = `당신이 ${city}에서 ${mode.label}${mode.particle} 선택할 수 있는 날`

  // 조건을 고치는 동안 결과가 화면 밖에 있으면 하단에 요약을 띄운다
  useEffect(() => {
    const seen = new Map<Element, boolean>()
    const observer = new IntersectionObserver((entries) => {
      for (const e of entries) seen.set(e.target, e.isIntersecting)
      setShowBar(!seen.get(result.current!) && !!seen.get(form.current!))
    })
    observer.observe(result.current!)
    observer.observe(form.current!)
    return () => observer.disconnect()
  }, [])

  return (
    <main className="lg:grid lg:grid-cols-2">
      <header className="flex flex-col bg-sage px-6 pt-6 pb-4 text-paper lg:sticky lg:top-0 lg:h-dvh lg:px-12 lg:pt-10 lg:pb-8">
        <h1 className="text-base">나의 선택권 지도</h1>
        <div ref={result} aria-live="polite" className="mt-7">
          <p className="text-lg leading-normal text-balance">{caption}</p>
          <p
            className={`mt-2 leading-[1.1] font-extrabold tracking-[-0.03em] text-balance ${
              outcome.kind === 'later'
                ? 'text-[clamp(2.5rem,14vw,5rem)] lg:text-[clamp(3rem,5.4vw,5rem)]'
                : 'text-[clamp(2rem,10vw,3.5rem)] lg:text-[clamp(2.25rem,4vw,3.5rem)]'
            }`}
          >
            {headline}
          </p>
          {detail && <p className={outcome.kind === 'later' ? 'mt-2 text-2xl' : 'mt-3 text-base'}>{detail}</p>}
        </div>
        <TrailMap
          outcome={outcome}
          city={city}
          className="trail-reveal mx-auto mt-4 w-full max-w-md lg:mt-8 lg:min-h-0 lg:max-w-none lg:flex-1"
        />
      </header>

      <div className="mx-auto w-full max-w-xl min-w-0 px-6 pt-10 pb-28 lg:px-12 lg:pt-20">
        <div ref={form}>
          <InputPanel inputs={inputs} onChange={(patch) => setInputs((prev) => ({ ...prev, ...patch }))} />
        </div>

        {outcome.kind !== 'empty' && (
          <>
            <section aria-label="자산이 자라는 모습" className="mt-20">
              <GrowthChart
                balances={balances}
                target={target}
                goalMonth={outcome.kind === 'later' ? outcome.months : null}
                startYear={today.getFullYear()}
              />
              <p className="text-sm text-soft">물가와 세금은 반영하지 않은 어림값이에요.</p>
            </section>
            <div className="mt-20">
              <GiftCard
                outcome={outcome}
                city={city}
                modeLabel={mode.label}
                headline={outcome.kind === 'far' ? FAR_CARD_LINE : headline}
              />
            </div>
          </>
        )}
      </div>

      {showBar && (
        <button
          type="button"
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
            })
          }
          className="fixed inset-x-0 bottom-0 flex items-baseline justify-between gap-4 bg-sage px-6 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] text-left text-paper lg:hidden"
        >
          <span className="truncate text-lg font-bold">{headline}</span>
          <span className="shrink-0 text-base">{outcome.kind === 'later' ? detail : '지도 보기'}</span>
        </button>
      )}
    </main>
  )
}
