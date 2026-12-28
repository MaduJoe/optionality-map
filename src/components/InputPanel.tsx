import { useRef } from 'react'
import { CITIES, MODES, type CityId, type ModeId } from '../content'
import { targetAmount } from '../lib/calc'
import { formatMoney } from '../lib/format'
import { NumberField, blank } from './NumberField'

export interface Inputs {
  mode: ModeId
  city: CityId
  customName: string
  monthlyCost: number
  assets: number
  monthlySaving: number
  annualRate: number
}

interface Props {
  inputs: Inputs
  onChange: (patch: Partial<Inputs>) => void
}

const chip = (selected: boolean) =>
  `min-h-11 rounded-md px-3 text-base ${
    selected ? 'bg-ink font-semibold text-paper' : 'bg-ink/6 text-ink hover:bg-ink/12'
  }`

export function InputPanel({ inputs, onChange }: Props) {
  const costRef = useRef<HTMLInputElement>(null)
  const cityName = CITIES.find((c) => c.id === inputs.city)?.name

  return (
    <section aria-label="나의 조건">
      <div role="group" aria-label="자유 모드" className="grid grid-cols-2 gap-5">
        {(Object.keys(MODES) as ModeId[]).map((id) => {
          const selected = inputs.mode === id
          return (
            <button
              key={id}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange({ mode: id })}
              className={`flex flex-col items-start border-t-4 pt-3 text-left ${
                selected ? 'border-sage text-ink' : 'border-ink/12 text-soft hover:border-ink/30'
              }`}
            >
              <span className={`block text-xl ${selected ? 'font-bold' : ''}`}>{MODES[id].label}</span>
              <span className="mt-1 block text-base">{formatMoney(targetAmount(id, inputs.monthlyCost))}</span>
              <span className="mt-1 block text-sm text-soft">{MODES[id].hint}</span>
            </button>
          )
        })}
      </div>

      <div role="group" aria-label="목표 도시" className="mt-12 flex flex-wrap gap-2">
        {CITIES.map((city) => (
          <button
            key={city.id}
            type="button"
            aria-pressed={inputs.city === city.id}
            onClick={() => onChange({ city: city.id, monthlyCost: city.monthlyCost })}
            className={chip(inputs.city === city.id)}
          >
            {city.label}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={inputs.city === 'custom'}
          onClick={() => {
            onChange({ city: 'custom' })
            costRef.current?.focus()
            costRef.current?.select()
          }}
          className={chip(inputs.city === 'custom')}
        >
          직접 입력
        </button>
      </div>

      <div className="mt-6 space-y-3 text-[21px] leading-[2.1]">
        <p>
          {cityName ?? (
            <input
              type="text"
              maxLength={12}
              autoComplete="off"
              aria-label="도시 이름"
              placeholder="도시 이름"
              value={inputs.customName}
              onChange={(e) => onChange({ customName: e.target.value })}
              style={{ width: `${Math.max(4, inputs.customName.length) + 1}em` }}
              className={blank}
            />
          )}
          에서 한 달에{' '}
          <NumberField
            label="월 생활비"
            value={inputs.monthlyCost}
            onChange={(monthlyCost) => onChange({ monthlyCost })}
            inputRef={costRef}
          />
          으로 지내고 싶어요.
        </p>
        <p>
          지금{' '}
          <NumberField label="현재 자산" value={inputs.assets} onChange={(assets) => onChange({ assets })} />이
          있고, 매달{' '}
          <NumberField
            label="월 저축·투자액"
            value={inputs.monthlySaving}
            onChange={(monthlySaving) => onChange({ monthlySaving })}
          />
          을 모아요.
        </p>
        <p>
          한 해에 <strong className="text-sage">{inputs.annualRate}%</strong>씩 불어난다고 볼게요.
        </p>
      </div>
      <input
        type="range"
        min={1}
        max={15}
        step={1}
        value={inputs.annualRate}
        aria-label="예상 연 수익률"
        aria-valuetext={`${inputs.annualRate}%`}
        onChange={(e) => onChange({ annualRate: Number(e.target.value) })}
        className="rate mt-1 w-full"
      />
      <div aria-hidden="true" className="flex justify-between text-sm text-soft">
        <span>1%</span>
        <span>15%</span>
      </div>
    </section>
  )
}
