import { useEffect, useRef, useState } from 'react'
import { CARD_MESSAGES } from '../content'
import type { Outcome } from '../lib/calc'
import { download, needsLongPress, renderCard } from '../lib/saveCard'
import { TrailMap } from './TrailMap'

interface Props {
  outcome: Outcome
  city: string
  modeLabel: string
  headline: string
}

export function GiftCard({ outcome, city, modeLabel, headline }: Props) {
  const card = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState(0)
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [image, setImage] = useState<string | null>(null)

  useEffect(() => {
    if (image) dialog.current?.showModal()
  }, [image])

  const save = async () => {
    setStatus('saving')
    try {
      const png = await renderCard(card.current!)
      if (needsLongPress()) {
        setImage(png)
        setStatus('idle')
      } else {
        download(png)
        setStatus('saved')
      }
    } catch (error) {
      console.error(error)
      setStatus('error')
    }
  }

  return (
    <section aria-label="선물 카드">
      <div
        ref={card}
        className="mx-auto flex aspect-[4/5] w-full max-w-sm flex-col overflow-hidden bg-sage p-6 text-paper"
      >
        <p className="text-[clamp(16px,4.8vw,21px)] leading-[1.6] font-semibold text-balance whitespace-pre-line">{CARD_MESSAGES[index]}</p>
        <TrailMap outcome={outcome} city={city} className="my-3 min-h-0 w-full flex-1" />
        <div className="flex items-end justify-between gap-4 text-[14px] leading-normal">
          <p>
            {city}, {modeLabel}
            <br />
            <strong>{headline}</strong>
          </p>
          <p className="shrink-0">나의 선택권 지도</p>
        </div>
      </div>

      <div className="mx-auto mt-5 max-w-sm space-y-1">
        <button
          type="button"
          onClick={save}
          disabled={status === 'saving'}
          className="min-h-13 w-full rounded-md bg-ink text-lg font-semibold text-paper disabled:opacity-60"
        >
          {status === 'saving' ? '카드를 만들고 있어요' : '카드로 간직하기'}
        </button>
        {CARD_MESSAGES.length > 1 && (
          <button
            type="button"
            onClick={() => {
              setIndex((index + 1) % CARD_MESSAGES.length)
              setStatus('idle')
            }}
            disabled={status === 'saving'}
            className="min-h-12 w-full text-base text-soft underline underline-offset-4"
          >
            다른 문구 보기
          </button>
        )}
        <p role="status" className="min-h-6 text-center text-sm text-soft">
          {status === 'saved' && '카드를 저장했어요.'}
          {status === 'error' && '카드를 만들지 못했어요. 한 번 더 누르거나 화면을 캡처해 주세요.'}
        </p>
      </div>

      {image && (
        <dialog
          ref={dialog}
          onClose={() => setImage(null)}
          aria-label="카드 저장"
          className="m-auto w-[min(24rem,calc(100vw-2.5rem))] bg-transparent text-center text-paper backdrop:bg-ink/85"
        >
          <p className="mb-4 text-lg font-semibold">이미지를 길게 눌러 저장하세요</p>
          <img src={image} alt="완성된 선물 카드" className="mx-auto max-h-[68dvh] w-auto max-w-full" />
          <button type="button" onClick={() => dialog.current?.close()} className="mt-3 min-h-12 px-6 text-base underline underline-offset-4">
            닫기
          </button>
        </dialog>
      )}
    </section>
  )
}
