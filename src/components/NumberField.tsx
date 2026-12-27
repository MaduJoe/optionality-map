import { useId, type Ref } from 'react'

interface Props {
  label: string
  value: number
  onChange: (value: number) => void
  inputRef?: Ref<HTMLInputElement>
}

const MAX_DIGITS = 7

export function NumberField({ label, value, onChange, inputRef }: Props) {
  const id = useId()
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-line py-4 focus-within:border-sage">
      <label htmlFor={id} className="shrink-0 text-base text-soft">
        {label}
      </label>
      <div className="flex min-w-0 items-baseline gap-1.5">
        <input
          id={id}
          ref={inputRef}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder="0"
          value={value === 0 ? '' : value.toLocaleString('ko-KR')}
          onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, '').slice(0, MAX_DIGITS)))}
          className="w-full min-w-0 bg-transparent text-right text-2xl font-semibold outline-none placeholder:text-soft/60"
        />
        <span className="shrink-0 text-base text-soft">만 원</span>
      </div>
    </div>
  )
}
