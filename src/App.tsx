import Clock from './components/Clock'
import Events from './components/Events'
import Music from './components/Music'
import RoutineTimer from './components/RoutineTimer'
import Transport from './components/Transport'
import Verse from './components/Verse'
import Weather from './components/Weather'
import { BIBLE_VERSES, CALENDAR_EVENTS, TRANSPORT, WEATHER } from './config'

function getTodaysVerse() {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
  )
  return BIBLE_VERSES[dayOfYear % BIBLE_VERSES.length]
}

export default function App() {
  const verse = getTodaysVerse()

  return (
    <div className="min-h-screen bg-zinc-100 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-8">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400 mb-2">Good morning</p>
            <h1 className="text-3xl md:text-4xl font-semibold">Morning Dashboard</h1>
          </div>
          <Clock />
        </header>

        <main className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <section className="xl:col-span-2 space-y-6">
            <RoutineTimer />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Weather config={WEATHER} />
              <Verse verse={verse} />
            </div>
          </section>

          <section className="space-y-6">
            <Events events={CALENDAR_EVENTS} />
            <Transport routes={TRANSPORT} />
            <Music />
          </section>
        </main>
      </div>
    </div>
  )
}
