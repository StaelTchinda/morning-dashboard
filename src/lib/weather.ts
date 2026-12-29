import { getCurrentLocation, reverseGeocode } from './location'

export interface WeatherConfig {
  temperature: number
  condition: string
  icon: string
  rainChance: number
  feelsLike?: number
  windSpeed?: number
  windUnit?: string
  locationName?: string
}

export interface TomorrowMorningWeather {
  minTemp: number
  maxTemp: number
  condition: string
  icon: string
  rainChance: number
  sunrise?: string
}

const WMO_MAP: Record<number, { condition: string; icon: string }> = {
    0: { condition: 'Clear sky', icon: '☀️' },
    1: { condition: 'Mainly clear', icon: '🌤️' },
    2: { condition: 'Partly cloudy', icon: '⛅' },
    3: { condition: 'Overcast', icon: '☁️' },
    45: { condition: 'Fog', icon: '🌫️' },
    48: { condition: 'Depositing rime fog', icon: '🌫️' },
    51: { condition: 'Light drizzle', icon: '🌦️' },
    53: { condition: 'Moderate drizzle', icon: '🌦️' },
    55: { condition: 'Dense drizzle', icon: '🌧️' },
    61: { condition: 'Slight rain', icon: '🌦️' },
    63: { condition: 'Moderate rain', icon: '🌧️' },
    65: { condition: 'Heavy rain', icon: '🌧️' },
    71: { condition: 'Slight snow', icon: '🌨️' },
    73: { condition: 'Moderate snow', icon: '🌨️' },
    75: { condition: 'Heavy snow', icon: '❄️' },
    80: { condition: 'Rain showers', icon: '🌦️' },
    81: { condition: 'Moderate showers', icon: '🌧️' },
    82: { condition: 'Violent showers', icon: '⛈️' },
    95: { condition: 'Thunderstorm', icon: '⛈️' },
};

export async function fetchWeatherConfig(
    coordinates?: {
        latitude: number,
        longitude: number,
    },
    unit: 'celsius' | 'fahrenheit' = 'celsius',
): Promise<WeatherConfig> {
    const resolvedCoordinates = coordinates ?? (await getCurrentLocation()).coordinates
    const { latitude, longitude } = resolvedCoordinates
    const params = new URLSearchParams({
        latitude: String(latitude),
        longitude: String(longitude),
        current:
            'temperature_2m,apparent_temperature,weather_code,wind_speed_10m',
        hourly: 'precipitation_probability',
        temperature_unit: unit,
        timezone: 'auto',
        forecast_days: '1',
        wind_speed_unit: 'kmh',
    });

    const [res, locationName] = await Promise.all([
        fetch(`https://api.open-meteo.com/v1/forecast?${params}`),
        reverseGeocode(latitude, longitude),
    ]);
    if (!res.ok) {
        throw new Error(`Open-Meteo request failed: ${res.status}`);
    }

    const data = await res.json();
    const code: number = data.current?.weather_code ?? 0;
    const mapped = WMO_MAP[code] ?? { condition: 'Unknown', icon: '🌡️' };

    const currentHourPrefix = String(data.current?.time ?? '').slice(0, 13);
    const times: string[] = data.hourly?.time ?? [];
    const probs: number[] = data.hourly?.precipitation_probability ?? [];
    const hourIdx = times.findIndex((t) => t.startsWith(currentHourPrefix));
    const rainChance = hourIdx >= 0 ? (probs[hourIdx] ?? 0) : (probs[0] ?? 0);

    return {
        temperature: Math.round(data.current?.temperature_2m ?? 0),
        feelsLike: Math.round(data.current?.apparent_temperature ?? 0),
        windSpeed: Math.round(data.current?.wind_speed_10m ?? 0),
        windUnit: 'km/h',
        condition: mapped.condition,
        icon: mapped.icon,
        rainChance,
        locationName,
    };
}

export async function fetchTomorrowMorningWeather(
    coordinates?: { latitude: number; longitude: number },
    unit: 'celsius' | 'fahrenheit' = 'celsius',
): Promise<TomorrowMorningWeather> {
    const resolvedCoordinates = coordinates ?? (await getCurrentLocation()).coordinates
    const { latitude, longitude } = resolvedCoordinates
    const params = new URLSearchParams({
        latitude: String(latitude),
        longitude: String(longitude),
        daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise',
        hourly: 'precipitation_probability,weather_code',
        temperature_unit: unit,
        timezone: 'auto',
        forecast_days: '2',
    })

    const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`)
    if (!res.ok) {
        throw new Error(`Open-Meteo request failed: ${res.status}`)
    }
    const data = await res.json()

    // Use tomorrow (index 1) when available, otherwise today.
    const dayIdx = (data.daily?.time?.length ?? 0) > 1 ? 1 : 0
    const tomorrowDate: string | undefined = data.daily?.time?.[dayIdx]
    const code: number = data.daily?.weather_code?.[dayIdx] ?? 0
    const mapped = WMO_MAP[code] ?? { condition: 'Unknown', icon: '🌡️' }

    // Prefer precipitation probability around 08:00 tomorrow if available.
    let rainChance: number = data.daily?.precipitation_probability_max?.[dayIdx] ?? 0
    if (tomorrowDate && Array.isArray(data.hourly?.time)) {
        const targetPrefix = `${tomorrowDate}T08`
        const idx = data.hourly.time.findIndex((t: string) => String(t).startsWith(targetPrefix))
        if (idx >= 0 && typeof data.hourly.precipitation_probability?.[idx] === 'number') {
            rainChance = data.hourly.precipitation_probability[idx]
        }
    }

    return {
        minTemp: Math.round(data.daily?.temperature_2m_min?.[dayIdx] ?? 0),
        maxTemp: Math.round(data.daily?.temperature_2m_max?.[dayIdx] ?? 0),
        condition: mapped.condition,
        icon: mapped.icon,
        rainChance,
        sunrise: data.daily?.sunrise?.[dayIdx],
    }
}
