import type { Ref } from 'react'

interface Props {
  label: string
  value: number
  onChange: (value: number) => void
  inputRef?: Ref<HTMLInputElement>
}

const MAX_DIGITS = 7

export const blank =
  'blank h-11 text-center font-bold text-sage outline-none placeholder:font-normal placeholder:text-soft'

/** 문장 속 빈칸. 단위(만 원)까지 함께 줄바꿈된다 */
export function NumberField({ label, value, onChange, inputRef }: Props) {
  const text = value === 0 ? '' : value.toLocaleString('ko-KR')
  return (
    <span className="whitespace-nowrap">
      <input
        ref={inputRef}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        aria-label={`${label} (만 원)`}
        placeholder="0"
        value={text}
        onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, '').slice(0, MAX_DIGITS)))}
        style={{ width: `${Math.max(3, text.length) + 1}ch` }}
        className={blank}
      />
      만 원
    </span>
  )
}
