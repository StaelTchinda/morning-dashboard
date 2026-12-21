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
    <div className="bg-white/70 dark:bg-zinc-900/70 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm">
      <p className={`text-lg leading-relaxed text-zinc-800 dark:text-zinc-200 ${needsTruncation ? `line-clamp-${limitLines}` : ''}`}>
        {text}
      </p>

      <p className="mt-4 text-base font-medium italic text-zinc-500 dark:text-zinc-400">
        {ref}
      </p>

      {needsTruncation && (
        <div className="mt-4">
          <button
            type="button"
            className="px-4 py-2 bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 rounded-lg text-sm font-medium"
          >
            {nextButtonText}
          </button>
        </div>
      )}
    </div>
  )
}
