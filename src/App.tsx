import { useEffect, useState } from 'react'
import Clock from './components/Clock'
import Events from './components/Events'
import Music from './components/Music'
import RoutineTimer from './components/RoutineTimer'
import Transport from './components/Transport'
import Verse from './components/Verse'
import Weather from './components/Weather'
import { BIBLE_VERSES, CALENDAR_EVENTS, WEATHER } from './config'
import { fetchVerseOfTheDay } from '@/lib/bible'
import { fetchWeatherConfig } from '@/lib/weather'

function getTodaysVerse() {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
  )
  return BIBLE_VERSES[dayOfYear % BIBLE_VERSES.length]
}

export default function App() {
  const [verse, setVerse] = useState(getTodaysVerse())
  const [weather, setWeather] = useState(WEATHER)

  useEffect(() => {
    fetchWeatherConfig()
      .then(setWeather)
      .catch((error) => {
        console.error('Failed to fetch weather config:', error)
      })

    fetchVerseOfTheDay()
      .then(setVerse)
      .catch((error) => {
        console.error('Failed to fetch verse of the day:', error)
      })
  }, [])

  return (
    <main className="flex flex-col min-h-screen p-8 md:p-12">
      <header className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        <div>
          <Clock />
        </div>

        <Weather config={weather} />
      </header>

      <Verse verse={verse} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 flex-grow min-h-0">
        <div className="flex flex-col gap-6">
          <Events events={CALENDAR_EVENTS} />
          <Transport />
        </div>

        <div className="flex flex-col gap-6 min-h-0">
          <Music />
          <RoutineTimer />
        </div>
      </div>
    </main>
  )
}
