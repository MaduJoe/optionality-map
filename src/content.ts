// ─────────────────────────────────────────────
// 문구와 기본값은 모두 여기서 고칠 수 있어요.
// ─────────────────────────────────────────────

/** 선물 카드 문구. 첫 번째 문구가 처음에 보여요. 줄바꿈은 \n */
export const CARD_MESSAGES = [
  '남의 속도표에서 내려와도 괜찮아.\n너만의 선택권은 이미 자라고 있으니까.',
  '오늘 하루를 버틴 것도\n앞으로 걸어간 거야.',
  '꼭 떠나지 않아도 돼.\n떠날 수 있다는 걸 알면 숨이 좀 쉬어지니까.',
  '천천히 가도 괜찮아.\n방향은 네가 정했잖아.',
  '쉬어 가도 길은 사라지지 않아.',
]

/** 50년 이상 걸릴 때 카드에 날짜 대신 적히는 말 */
export const FAR_CARD_LINE = '서두르지 않아도 괜찮아요'

export type CityId = 'tbilisi' | 'chiangmai' | 'ubud' | 'seoul' | 'custom'

/** monthlyCost 단위는 만 원 */
export const CITIES: { id: CityId; label: string; name: string; monthlyCost: number }[] = [
  { id: 'tbilisi', label: '조지아 트빌리시', name: '트빌리시', monthlyCost: 200 },
  { id: 'chiangmai', label: '태국 치앙마이', name: '치앙마이', monthlyCost: 180 },
  { id: 'ubud', label: '발리 우붓', name: '우붓', monthlyCost: 220 },
  { id: 'seoul', label: '서울', name: '서울', monthlyCost: 300 },
]

/** '직접 입력'에서 도시 이름을 비워뒀을 때 쓰는 말 */
export const UNNAMED_CITY = '내가 고른 곳'

export type ModeId = 'year' | 'full'

/** particle: 이름 뒤에 붙는 조사(을/를) */
export const MODES: Record<ModeId, { label: string; particle: string; hint: string }> = {
  year: { label: '1년 떠나보기', particle: '를', hint: '1년 치 생활비를 모으는 날까지' },
  full: {
    label: '완전한 선택권',
    particle: '을',
    hint: '자산의 4%로 한 해를 살 수 있는 날까지',
  },
}

export const DEFAULTS = {
  mode: 'full' as ModeId,
  city: 'tbilisi' as CityId,
  assets: 3000,
  monthlySaving: 150,
  annualRate: 6,
}
