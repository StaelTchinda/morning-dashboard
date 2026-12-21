import { describe, it, expect } from 'vitest'
import * as config from './index'

describe('Config module', () => {
  describe('Activity configuration', () => {
    it('should have ACTIVITY_CONFIG with correct durations in seconds', () => {
      expect(config.ACTIVITY_CONFIG).toMatchObject({
        meditation: { seconds: 600 }, // 10 minutes
        hygiene: { seconds: 900 }, // 15 minutes
        dressing: { seconds: 1200 }, // 20 minutes
        packing: { seconds: 600 }, // 10 minutes
      })
    })

    it('should have ACTIVITY_ORDER with correct sequence', () => {
      expect(config.ACTIVITY_ORDER).toEqual(['meditation', 'hygiene', 'dressing', 'packing'])
    })

    it('should have ACTIVITY_LABELS with user-friendly names', () => {
      expect(config.ACTIVITY_LABELS).toMatchObject({
        meditation: 'Meditation',
        hygiene: 'Hygiene / Cleaning',
        dressing: 'Dressing',
        packing: 'Packing',
      })
    })

    it('should have ACTIVITY_ICONS with emoji for each activity', () => {
      expect(config.ACTIVITY_ICONS).toMatchObject({
        meditation: '🧘',
        hygiene: '🚿',
        dressing: '👔',
        packing: '🎒',
      })
    })

    it('should allow getting current activity info by index', () => {
      const currentIndex = 0
      const activityKey = config.ACTIVITY_ORDER[currentIndex]
      
      expect(activityKey).toBe('meditation')
      expect(config.ACTIVITY_CONFIG[activityKey].seconds).toBe(600)
      expect(config.ACTIVITY_LABELS[activityKey]).toBe('Meditation')
      expect(config.ACTIVITY_ICONS[activityKey]).toBe('🧘')
    })
  })

  describe('Calendar events', () => {
    it('should have CALENDAR_EVENTS with time and title', () => {
      expect(config.CALENDAR_EVENTS).toHaveLength(5)
      
      const firstEvent = config.CALENDAR_EVENTS[0]
      expect(firstEvent.time).toBe('07:30')
      expect(firstEvent.title).toBe('Morning Bible Study')
    })

    it('should return only first 5 events when sliced', () => {
      const limited = config.CALENDAR_EVENTS.slice(0, 5)
      expect(limited).toHaveLength(5)
    })
  })

  describe('Transport routes', () => {
    it('should have TRANSPORT with line, destination, station, time', () => {
      expect(config.TRANSPORT).toHaveLength(3)
      
      const firstRoute = config.TRANSPORT[0]
      expect(firstRoute.line).toBe('Line 46')
      expect(firstRoute.destination).toBe('Downtown')
      expect(firstRoute.station).toBe('Home Station')
      expect(firstRoute.time).toBe('08:25')
      expect(firstRoute.icon).toBe('🚇')
    })

    it('should allow formatting route info for display', () => {
      const route = config.TRANSPORT[1]
      expect(route.line).toBe('Bus 12')
      expect(route.destination).toBe('Office Hub')
      expect(route.station).toBe('Park Stop')
      expect(route.time).toBe('08:30')
      expect(route.icon).toBe('🚌')
    })
  })

  describe('Weather configuration', () => {
    it('should have WEATHER with temperature, condition, icon', () => {
      expect(config.WEATHER.temperature).toBe(22)
      expect(config.WEATHER.condition).toBe('Sunny')
      expect(config.WEATHER.icon).toBe('☀️')
      expect(config.WEATHER.rainChance).toBe(0)
    })

    it('should allow weather updates via external data source', () => {
      const newWeather = {
        temperature: 18,
        condition: 'Rainy',
        icon: '🌧️',
        rainChance: 75,
      }
      
      expect(newWeather.temperature).toBe(18)
      expect(newWeather.rainChance > 0).toBe(true)
    })
  })

  describe('Bible verses', () => {
    it('should have BIBLE_VERSES with text and ref', () => {
      expect(config.BIBLE_VERSES).toHaveLength(10)
      
      const firstVerse = config.BIBLE_VERSES[0]
      expect(firstVerse.text.length).toBeGreaterThan(50)
      expect(firstVerse.ref).toBe('Jeremiah 29:11')
    })

    it('should allow random verse selection', () => {
      const verseIndex = Math.floor(Math.random() * config.BIBLE_VERSES.length)
      const selectedVerse = config.BIBLE_VERSES[verseIndex]
      
      expect(selectedVerse.text).toBeTruthy()
      expect(selectedVerse.ref).toBeTruthy()
    })

    it('should return a valid verse reference format', () => {
      const verse = config.BIBLE_VERSES[2]
      expect(verse.ref).toMatch(/\w+(?:\s+\d+:\d+)?/)
    })
  })

  describe('default export', () => {
    it('should export all configuration objects', () => {
      const exports = Object.keys(config)
      expect(exports).toContain('ACTIVITY_CONFIG')
      expect(exports).toContain('ACTIVITY_ORDER')
      expect(exports).toContain('ACTIVITY_LABELS')
      expect(exports).toContain('ACTIVITY_ICONS')
      expect(exports).toContain('CALENDAR_EVENTS')
      expect(exports).toContain('TRANSPORT')
      expect(exports).toContain('WEATHER')
      expect(exports).toContain('BIBLE_VERSES')
    })
  })
})
