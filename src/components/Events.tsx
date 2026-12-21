interface Event {
  time: string
  title: string
}

interface EventsProps {
  events: Event[]
  seeAllText?: string
}

export default function Events({ events, seeAllText = 'See All' }: EventsProps) {
  const displayEvents = events.slice(0, 5)
  const hasMore = events.length > 5

  return (
    <div className="bg-white/70 dark:bg-zinc-900/70 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm">
      <div className="flex items-center mb-4 text-zinc-800 dark:text-zinc-100">
        <span aria-hidden="true">📅</span>
        <h2 className="text-lg font-semibold ml-2">Calendar</h2>
      </div>

      <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-4">
        {new Date().toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        })}
      </p>

      <div className="space-y-3">
        {displayEvents.map((event, index) => (
          <div key={`${event.time}-${index}`} className="flex gap-4 items-baseline text-base">
            <span className="font-semibold text-zinc-900 dark:text-zinc-100 min-w-[3.5rem]">{event.time}</span>
            <span className="text-zinc-700 dark:text-zinc-300">{event.title}</span>
          </div>
        ))}
      </div>

      {hasMore && (
        <button
          type="button"
          className="w-full mt-5 px-4 py-2 bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 rounded-lg text-sm font-medium"
        >
          {seeAllText}
        </button>
      )}
    </div>
  )
}
