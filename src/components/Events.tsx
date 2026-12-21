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
    <article className="bg-card rounded-lg border border-default p-6">
      <h3 className="text-sm text-muted font-medium uppercase tracking-widest mb-4 flex items-center gap-2">
        <span aria-hidden="true">📅</span> Calendar
      </h3>

      <p className="text-sm text-muted mb-4">
        {new Date().toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        })}
      </p>

      <ul className="space-y-4">
        {displayEvents.map((event, index) => (
          <li key={`${event.time}-${index}`} className="flex items-baseline gap-4">
            <span className="text-xl font-semibold w-20">{event.time}</span>
            <span>{event.title}</span>
          </li>
        ))}
      </ul>

      {hasMore && (
        <button
          type="button"
          className="mt-5 inline-flex items-center justify-center h-10 px-4 border border-default text-sm font-medium rounded-md hover:bg-muted transition-colors"
        >
          {seeAllText}
        </button>
      )}
    </article>
  )
}
