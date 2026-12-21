export default function Music() {
  return (
    <div className="bg-white/70 dark:bg-zinc-900/70 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm">
      <div className="flex items-center mb-4 text-zinc-800 dark:text-zinc-100">
        <span aria-hidden="true">🎵</span>
        <h2 className="text-lg font-semibold ml-2">Music</h2>
      </div>
      <div className="rounded-lg border border-dashed border-zinc-300 dark:border-zinc-700 p-6 text-center text-zinc-500 dark:text-zinc-400">
        <p className="font-medium mb-1">Morning Playlist</p>
        <p className="text-sm">Connect Spotify or add a local playlist link here.</p>
      </div>
    </div>
  )
}
