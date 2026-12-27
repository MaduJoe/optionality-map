import { useId, useRef } from 'react'
import { CITIES, MODES, type CityId, type ModeId } from '../content'
import { NumberField } from './NumberField'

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
  `min-h-11 rounded-full border px-4 text-base transition-colors ${
    selected ? 'border-sage bg-sage text-paper' : 'border-line text-ink hover:border-sage'
  }`

export function InputPanel({ inputs, onChange }: Props) {
  const rateId = useId()
  const costRef = useRef<HTMLInputElement>(null)

  return (
    <section aria-label="나의 조건" className="space-y-10">
      <div>
        <div role="group" aria-label="자유 모드" className="grid grid-cols-2 border-b border-line">
          {(Object.keys(MODES) as ModeId[]).map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={inputs.mode === id}
              onClick={() => onChange({ mode: id })}
              className={`-mb-px min-h-12 border-b-2 text-lg transition-colors ${
                inputs.mode === id
                  ? 'border-sage font-semibold text-ink'
                  : 'border-transparent text-soft hover:text-ink'
              }`}
            >
              {MODES[id].label}
            </button>
          ))}
        </div>
        <p className="mt-3 text-sm text-soft">{MODES[inputs.mode].hint}</p>
      </div>

      <div>
        <h2 className="text-lg font-semibold">어디에서 지내고 싶나요?</h2>
        <div role="group" aria-label="목표 도시" className="mt-4 flex flex-wrap gap-2">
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
        <div className="mt-4">
          {inputs.city === 'custom' && (
            <label className="flex items-baseline justify-between gap-4 border-b border-line py-4 focus-within:border-sage">
              <span className="shrink-0 text-base text-soft">도시 이름</span>
              <input
                type="text"
                maxLength={12}
                autoComplete="off"
                placeholder="예: 리스본"
                value={inputs.customName}
                onChange={(e) => onChange({ customName: e.target.value })}
                className="w-full min-w-0 bg-transparent text-right text-xl font-semibold outline-none placeholder:font-normal placeholder:text-soft/60"
              />
            </label>
          )}
          <NumberField
            label="월 생활비"
            value={inputs.monthlyCost}
            onChange={(monthlyCost) => onChange({ monthlyCost })}
            inputRef={costRef}
          />
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold">지금은 어디쯤인가요?</h2>
        <NumberField label="현재 자산" value={inputs.assets} onChange={(assets) => onChange({ assets })} />
        <NumberField
          label="월 저축·투자액"
          value={inputs.monthlySaving}
          onChange={(monthlySaving) => onChange({ monthlySaving })}
        />
        <div className="pt-4">
          <div className="flex items-baseline justify-between">
            <label htmlFor={rateId} className="text-base text-soft">
              예상 연 수익률
            </label>
            <span className="text-2xl font-semibold">{inputs.annualRate}%</span>
          </div>
          <input
            id={rateId}
            type="range"
            min={1}
            max={15}
            step={1}
            value={inputs.annualRate}
            aria-valuetext={`${inputs.annualRate}%`}
            onChange={(e) => onChange({ annualRate: Number(e.target.value) })}
            className="mt-2 h-11 w-full accent-sage"
          />
        </div>
      </div>
    </section>
  )
}
