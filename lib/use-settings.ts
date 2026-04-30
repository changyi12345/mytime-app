'use client'

import { useState, useEffect } from 'react'

export interface Settings {
  taskReminders: boolean
  dailySummary: boolean
  soundEffects: boolean
  reminderTime: number // minutes before
}

const STORAGE_KEY = 'mytimeshift-settings'

const defaultSettings: Settings = {
  taskReminders: true,
  dailySummary: true,
  soundEffects: true,
  reminderTime: 5,
}

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(defaultSettings)
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        setSettings(JSON.parse(stored))
      } catch (e) {
        console.error('Failed to parse settings', e)
      }
    }
    setIsLoaded(true)
  }, [])

  const updateSettings = (updates: Partial<Settings>) => {
    const newSettings = { ...settings, ...updates }
    setSettings(newSettings)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newSettings))
  }

  return { settings, updateSettings, isLoaded }
}
