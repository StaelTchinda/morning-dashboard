export interface Coordinates {
  latitude: number
  longitude: number
}

const ESSEN_FALLBACK: Coordinates = {
  latitude: 51.4556,
  longitude: 7.0116,
}

export function getCurrentLocation(
  fallback: Coordinates = ESSEN_FALLBACK,
  timeoutMs = 5000
): Promise<Coordinates> {
  if (typeof window === 'undefined' || !('geolocation' in navigator)) {
    return Promise.resolve(fallback)
  }

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        }),
      () => resolve(fallback),
      { timeout: timeoutMs, maximumAge: 10 * 60 * 1000 }
    )
  })
}

export async function reverseGeocode(
  latitude: number,
  longitude: number
): Promise<string | undefined> {
  try {
    const params = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      localityLanguage: 'en',
    })
    const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?${params}`)
    if (!res.ok) return undefined
    const data = await res.json()
    const name = data.city || data.locality || data.principalSubdivision
    return typeof name === 'string' && name.trim() ? name : undefined
  } catch {
    return undefined
  }
}