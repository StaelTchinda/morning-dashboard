export interface ActivityConfig {
  seconds: number
}

export type ActivityName = 'meditation' | 'hygiene' | 'dressing' | 'packing'
export const ACTIVITY_CONFIG: Record<string, ActivityConfig> = {
  meditation: { seconds: 3600 }, // 60 minutes
  hygiene: { seconds: 900 }, // 15 minutes
  dressing: { seconds: 300 }, // 5 minutes
  packing: { seconds: 300 }, // 5 minutes
}

export const ACTIVITY_ORDER = ['meditation', 'hygiene', 'dressing', 'packing'] as const

export interface ActivityLabels {
  [key: string]: string
}

export const ACTIVITY_LABELS: ActivityLabels = {
  meditation: 'Meditation',
  hygiene: 'Hygiene',
  dressing: 'Dressing',
  packing: 'Packing',
}

export interface ActivityIcons {
  [key: string]: string
}

export const ACTIVITY_ICONS: ActivityIcons = {
  meditation: '🧘',
  hygiene: '🚿',
  dressing: '👔',
  packing: '🎒',
}

// Evening wind-down routine
export const EVENING_ACTIVITY_ORDER = ['tidy', 'hygiene', 'read', 'lightsout'] as const

export const EVENING_ACTIVITY_CONFIG: Record<string, ActivityConfig> = {
  tidy: { seconds: 600 },      // 10 minutes
  hygiene: { seconds: 900 },   // 15 minutes
  read: { seconds: 1200 },     // 20 minutes
  lightsout: { seconds: 300 }, // 5 minutes buffer
}

export const EVENING_ACTIVITY_LABELS: ActivityLabels = {
  tidy: 'Tidy up / prep',
  hygiene: 'Evening hygiene',
  read: 'Read / unwind',
  lightsout: 'Lights out',
}

export const EVENING_ACTIVITY_ICONS: ActivityIcons = {
  tidy: '🧺',
  hygiene: '🪥',
  read: '📖',
  lightsout: '🌙',
}

export const DEFAULT_BEDTIME = '22:30'
export const DEFAULT_WINDDOWN = '22:00'

export const SHUTDOWN_CHECKLIST_ITEMS = [
  'Bag packed',
  'Clothes laid out',
  'Lunch / water ready',
  'Phone on charger',
  'Top 3 for tomorrow noted',
] as const

export interface TransportRoute {
  line: string
  destination: string
  station: string
  time: string
  icon?: string
}

export const TRANSPORT: TransportRoute[] = [
  { line: 'Line 46', destination: 'Downtown', station: 'Home Station', time: '08:25', icon: '🚇' },
  { line: 'Bus 12', destination: 'Office Hub', station: 'Park Stop', time: '08:30', icon: '🚌' },
  { line: 'Line 47', destination: 'Downtown Express', station: 'Home Station', time: '08:35', icon: '🚇' },
]

export interface WeatherConfig {
  temperature: number
  condition: string
  icon: string
  rainChance: number
}

export const WEATHER: WeatherConfig = {
  temperature: 22,
  condition: 'Sunny',
  icon: '☀️',
  rainChance: 0,
}

export interface BibleVerse {
  text: string
  ref: string
}

export const BIBLE_VERSES: BibleVerse[] = [
  { text: "For I know the plans I have for you, plans to prosper you and not to harm you, plans to give you hope and a future.", ref: "Jeremiah 29:11" },
  { text: "I can do all things through Christ who strengthens me.", ref: "Philippians 4:13" },
  { text: "Trust in the Lord with all your heart and lean not on your own understanding.", ref: "Proverbs 3:5" },
  { text: "Begin each day by thanking God, for He will not let you fall.", ref: "Proverbs 3:24 (paraphrase)" },
  { text: "Be strong and courageous. Do not be afraid or discouraged.", ref: "Joshua 1:9" },
  { text: "Come to me, all who are weary and burdened, and I will give you rest.", ref: "Matthew 11:28" },
  { text: "The Lord is my shepherd; I shall not want.", ref: "Psalm 23:1" },
  { text: "For God did not give us a spirit of fear, but of power and love and discipline.", ref: "2 Timothy 1:7" },
  { text: "And we know that in all things God works for the good of those who love him.", ref: "Romans 8:28" },
  { text: "Whatever you do, work at it with all your heart, as working for the Lord.", ref: "Colossians 3:23" },
]

export default {
  ACTIVITY_CONFIG,
  ACTIVITY_ORDER,
  ACTIVITY_LABELS,
  ACTIVITY_ICONS,
  TRANSPORT,
  WEATHER,
  BIBLE_VERSES,
} as const
