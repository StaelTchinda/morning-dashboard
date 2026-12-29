import type { FormEvent } from 'react'

const GOOGLE_CALENDAR_URL = 'https://calendar.google.com/calendar/'

type CalendarSetupProps = {
  url: string
  error: string
  onChange: (value: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onBack: () => void
}

export default function CalendarSetup({ url, error, onChange, onSubmit, onBack }: CalendarSetupProps) {
  return (
    <section id="calendar-setup" className="rounded-md border border-default p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h4 className="text-sm font-semibold">Add a public Google Calendar</h4>
        <button
          type="button"
          onClick={onBack}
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
        {' '}and choose the calendar you want to connect.
      </p>
      <ol className="list-decimal pl-5 space-y-2 text-sm mb-4">
        <li>Open Settings and select your calendar under “Settings for my calendars.”</li>
        <li>
          Under “Access permissions for events,” enable “Make available to the public” and choose what details people
          can see.
        </li>
        <li>Under “Integrate calendar,” copy the embed URL from the iframe code.</li>
        <li>Paste that URL below. Do not use the “Secret address in iCal format.”</li>
      </ol>
      <p className="text-sm text-muted mb-4">
        Google embeds only public calendars. Use a separate calendar if you do not want personal event details visible to
        others.
      </p>
      <form onSubmit={onSubmit} className="space-y-3">
        <label htmlFor="calendar-embed-url" className="block text-sm font-medium">
          Google Calendar embed URL
        </label>
        <input
          id="calendar-embed-url"
          type="url"
          value={url}
          onChange={(event) => onChange(event.target.value)}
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
          {error && <p role="alert" className="self-center text-sm text-red-600">{error}</p>}
        </div>
      </form>
    </section>
  )
}
