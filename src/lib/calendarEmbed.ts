const GOOGLE_CALENDAR_ORIGIN = 'https://calendar.google.com'
const MAX_EMBED_URL_LENGTH = 2048

export function parseGoogleCalendarEmbedUrl(input: string): string | null {
  const value = input.trim()
  if (!value || value.length > MAX_EMBED_URL_LENGTH) return null

  try {
    const url = new URL(value)
    if (
      url.origin !== GOOGLE_CALENDAR_ORIGIN ||
      url.pathname !== '/calendar/embed' ||
      !url.searchParams.get('src')?.trim()
    ) {
      return null
    }

    url.searchParams.set('mode', 'AGENDA')
    return url.href
  } catch {
    return null
  }
}
