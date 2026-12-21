import { useEffect, useRef } from 'react'

interface ClockProps {}

export default function Clock({}: ClockProps) {
  const timeRef = useRef<HTMLDivElement>(null)
  const dateRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      
      // Update time (24-hour format HH:MM)
      const hours = String(now.getHours()).padStart(2, '0')
      const minutes = String(now.getMinutes()).padStart(2, '0')
      if (timeRef.current) {
        timeRef.current.textContent = `${hours}:${minutes}`
      }
      
      // Update date (full weekday name with month and year)
      const options: Intl.DateTimeFormatOptions = {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }
      if (dateRef.current) {
        dateRef.current.textContent = now.toLocaleDateString('en-US', options)
      }
    }
    
    updateTime() // Update immediately on mount
    const intervalId = setInterval(updateTime, 1000) // Update every second
    
    return () => clearInterval(intervalId)
  }, [])

  return (
    <div className="flex flex-col items-baseline gap-1-5">
      <div ref={dateRef} className="text-xl text-muted" aria-label="Current date"></div>
      <div ref={timeRef} className="text-6xl md:text-7xl font-bold tracking-tight mb-2">
        --:--
      </div>
    </div>
  )
}
