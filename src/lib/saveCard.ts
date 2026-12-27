const FONT_FAMILY = 'Pretendard Variable'

/** 링크 다운로드가 막히거나 사진첩에 저장되지 않는 환경 (카카오톡 등 인앱 브라우저, iOS) */
export function needsLongPress(): boolean {
  const ua = navigator.userAgent
  const inApp = /KAKAOTALK|NAVER\(inapp|Instagram|FBAN|FBAV|Line\/|; wv\)/i.test(ua)
  const iOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
  return inApp || iOS
}

function covers(range: string, codes: number[]): boolean {
  return range.split(',').some((part) => {
    const [from, to = from] = part.trim().replace(/^U\+/i, '').split('-')
    const lo = parseInt(from, 16)
    const hi = parseInt(to, 16)
    return codes.some((c) => c >= lo && c <= hi)
  })
}

async function toDataUrl(url: string): Promise<string> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`font ${res.status}`)
  const blob = await res.blob()
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

/** Pretendard는 약 90개 조각으로 나뉘어 있어서, 카드에 쓰인 글자가 든 조각만 골라 넣는다 */
async function cardFontCSS(text: string): Promise<string> {
  const codes = [...new Set(text)].map((ch) => ch.codePointAt(0)!)
  const jobs: Promise<string>[] = []
  for (const sheet of document.styleSheets) {
    if (!sheet.href?.includes('pretendard')) continue
    for (const rule of sheet.cssRules) {
      if (!(rule instanceof CSSFontFaceRule)) continue
      const range = rule.style.getPropertyValue('unicode-range')
      const src = rule.style.getPropertyValue('src').match(/url\(["']?([^"')]+)["']?\)/)?.[1]
      if (!src || !covers(range, codes)) continue
      jobs.push(
        toDataUrl(new URL(src, sheet.href).href).then(
          (data) =>
            `@font-face{font-family:'${FONT_FAMILY}';font-weight:45 920;src:url(${data}) format('woff2');unicode-range:${range}}`,
        ),
      )
    }
  }
  return (await Promise.all(jobs)).join('\n')
}

export async function renderCard(node: HTMLElement): Promise<string> {
  // 폰트를 못 받아도 기기 기본 폰트로 카드는 만들어 준다
  const fontEmbedCSS = await cardFontCSS(node.textContent ?? '').catch(() => '')
  const { toPng } = await import('html-to-image')
  return toPng(node, { pixelRatio: 3, fontEmbedCSS, stabilizationAttempts: 3 })
}

export function download(dataUrl: string) {
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = '나의-선택권-지도.png'
  document.body.append(a)
  a.click()
  a.remove()
}
