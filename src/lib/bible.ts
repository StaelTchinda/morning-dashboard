
export interface VerseData {
  text: string
  ref: string
  imageUrl?: string
  limitLines?: number
}

const FALLBACK_VERSE: VerseData = {
  text: 'The steadfast love of the Lord never ceases; his mercies never come to an end.',
  ref: 'Lamentations 3:22 (ESV)',
}

export async function fetchVerseOfTheDay(
  translation: 'kjv' | 'niv' = 'kjv'
): Promise<VerseData> {
  try {
    const res = await fetch(
      `https://beta.ourmanna.com/api/v1/get/?format=json&order=daily&translation=${translation}`,
    )
    if (!res.ok) return FALLBACK_VERSE

    const data = await res.json()
    const details = data?.verse?.details
    if (!details?.text || !details?.reference) return FALLBACK_VERSE

    return {
      text: String(details.text).trim(),
      ref: `${String(details.reference).trim()} (${String(details.version ?? translation).toUpperCase()})`,
    }
  } catch {
    return FALLBACK_VERSE
  }
}