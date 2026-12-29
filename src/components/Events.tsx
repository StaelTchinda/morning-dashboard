import { useState, type FormEvent } from 'react'
import { parseGoogleCalendarEmbedUrl } from '../lib/calendarEmbed'

const CALENDAR_STORAGE_KEY = 'morning-dashboard-calendar-embed'

function readCalendarSettings(): { url?: string; error: string } {
  try {
    const savedUrl = window.localStorage.getItem(CALENDAR_STORAGE_KEY)
    if (!savedUrl) return { error: '' }

    const validUrl = parseGoogleCalendarEmbedUrl(savedUrl)
    return validUrl
      ? { url: validUrl, error: '' }
      : { error: 'Saved calendar URL is invalid. Add it again to reconnect.' }
  } catch {
    return { error: 'Calendar settings could not be read from this browser.' }
  }
}

const GOOGLE_CALENDAR_URL = 'https://calendar.google.com/calendar/'

export default function Events() {
  const [initialCalendar] = useState(readCalendarSettings)
  const [activeEmbedUrl, setActiveEmbedUrl] = useState(initialCalendar.url)
  const [showSetup, setShowSetup] = useState(false)
  const [calendarUrlInput, setCalendarUrlInput] = useState('')
  const [setupError, setSetupError] = useState(initialCalendar.error)

  const handleSaveCalendar = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const validUrl = parseGoogleCalendarEmbedUrl(calendarUrlInput)
    if (!validUrl) {
      setSetupError('Enter the full HTTPS public Google Calendar embed URL from the iframe src.')
      return
    }

    try {
      window.localStorage.setItem(CALENDAR_STORAGE_KEY, validUrl)
    } catch {
      setSetupError('Could not save this calendar in your browser. Check its storage settings and try again.')
      return
    }

    setActiveEmbedUrl(validUrl)
    setShowSetup(false)
    setCalendarUrlInput('')
    setSetupError('')
  }

  const handleDisconnectCalendar = () => {
    try {
      window.localStorage.removeItem(CALENDAR_STORAGE_KEY)
    } catch {
      setSetupError('Could not disconnect the calendar from this browser.')
      return
    }

    setActiveEmbedUrl(undefined)
    setSetupError('')
  }

  return (
    <article className="bg-card rounded-lg border border-default p-6">
      <h3 className="text-sm text-muted font-medium uppercase tracking-widest mb-4 flex items-center gap-2">
        <span aria-hidden="true">📅</span> Calendar
      </h3>

      {showSetup ? (
        <section id="calendar-setup" className="rounded-md border border-default p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h4 className="text-sm font-semibold">Add a public Google Calendar</h4>
            <button
              type="button"
              onClick={() => setShowSetup(false)}
              className="text-sm text-muted hover:text-[hsl(var(--foreground))]"
            >
              Back to calendar
            </button>
          </div>
          <p className="text-sm text-muted mb-3">
            Open{' '}
            <a href={GOOGLE_CALENDAR_URL} target="_blank" rel="noopener noreferrer" className="underline">
              Google Calendar
            </a>
            {' '}and select the calendar you want to share. Google embeds only public calendars; anyone may be able to
            view their events, so use a separate calendar if your personal events are sensitive.
          </p>
          <ol className="list-decimal pl-5 space-y-2 text-sm mb-4">
            <li>Open Settings and select the calendar under “Settings for my calendars.”</li>
            <li>
              Under “Access permissions for events,” enable “Make available to the public” and choose what details
              people can see.
            </li>
            <li>
              Open “Integrate calendar,” customize the embed if you like, and copy the URL from the <code>src</code>{' '}
              attribute in its iframe code.
            </li>
            <li>Paste that URL below. Do not use the “Secret address in iCal format.”</li>
          </ol>
          <form onSubmit={handleSaveCalendar} className="space-y-3">
            <label htmlFor="calendar-embed-url" className="block text-sm font-medium">
              Google Calendar embed URL
            </label>
            <input
              id="calendar-embed-url"
              type="url"
              value={calendarUrlInput}
              onChange={(event) => setCalendarUrlInput(event.target.value)}
              placeholder="https://calendar.google.com/calendar/embed?src=..."
              autoComplete="url"
              className="w-full rounded-md border border-default bg-card px-3 py-2 text-sm"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                className="inline-flex items-center justify-center h-10 px-4 bg-primary text-primary-foreground text-sm font-medium rounded-md"
              >
                Save and preview
              </button>
              {setupError && <p role="alert" className="self-center text-sm text-red-600">{setupError}</p>}
            </div>
          </form>
        </section>
      ) : activeEmbedUrl ? (
        <>
          {setupError && <p role="alert" className="mb-2 text-sm text-red-600">{setupError}</p>}
          <iframe
            title="Google Calendar preview"
            src={activeEmbedUrl}
            className="w-full h-[420px] rounded-md border border-default bg-card"
            loading="lazy"
            referrerPolicy="no-referrer"
          />
          <div className="mt-3 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowSetup(true)}
              className="text-sm text-muted hover:text-[hsl(var(--foreground))]"
            >
              Edit setup
            </button>
            <button
              type="button"
              onClick={handleDisconnectCalendar}
              className="text-sm text-muted hover:text-[hsl(var(--foreground))]"
            >
              Disconnect
            </button>
          </div>
          <p className="mt-3 text-sm text-muted">
            Your public{' '}
            <a href={GOOGLE_CALENDAR_URL} target="_blank" rel="noopener noreferrer" className="underline">
              Google Calendar
            </a>{' '}
            appears here in schedule view. Its visibility follows your Google sharing settings.
          </p>
        </>
      ) : (
        <div className="flex flex-col items-center gap-3 py-6 text-center">
          <p className="text-sm font-medium">Connect a calendar to see your events here.</p>
          <p className="text-sm text-muted">
            Set up your{' '}
            <a href={GOOGLE_CALENDAR_URL} target="_blank" rel="noopener noreferrer" className="underline">
              Google Calendar
            </a>{' '}
            to show your schedule.
          </p>
          {setupError && <p role="alert" className="text-sm text-red-600">{setupError}</p>}
          <button
            type="button"
            onClick={() => setShowSetup(true)}
            className="inline-flex items-center justify-center h-10 px-4 bg-primary text-primary-foreground text-sm font-medium rounded-md"
          >
            Connect calendar
          </button>
        </div>
      )}
    </article>
  )
}
