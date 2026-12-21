interface VerseData {
  text: string
  ref: string
  limitLines?: number
}

interface VerseProps {
  verse: VerseData
  nextButtonText?: string
  limitLines?: number
}

export default function Verse({
  verse,
  nextButtonText = 'Read more',
  limitLines: limitLinesProp,
}: VerseProps) {
  const { text, ref } = verse
  const limitLines = limitLinesProp ?? verse.limitLines ?? 0

  const lines = text.split('\n')
  const needsTruncation = limitLines > 0 && lines.length > limitLines

  return (
    <section className="mb-8">
      <h2 className="text-sm text-muted font-medium uppercase tracking-widest mb-3 flex items-center gap-2">
        <span aria-hidden="true">📖</span> Daily Verse
        <span className="normal-case tracking-normal font-normal">
          ·{' '}
          <a
            href="https://ourmanna.com/"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-2 hover:text-[hsl(var(--foreground))]"
          >
            OurManna
          </a>
        </span>
      </h2>
      <p
        className={`text-2xl md:text-3xl leading-relaxed ${needsTruncation ? `line-clamp-${limitLines}` : ''}`}
      >
        {text}
      </p>
      <p className="text-xl mt-4 font-medium italic text-muted">
        {ref}
      </p>

      {needsTruncation && (
        <div className="mt-4">
          <button
            type="button"
            className="inline-flex items-center justify-center h-10 px-4 bg-primary text-primary-foreground text-sm font-medium rounded-md hover:opacity-90 transition-opacity"
          >
            {nextButtonText}
          </button>
        </div>
      )}
    </section>
  )
}
