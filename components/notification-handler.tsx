'use client'

import { useEffect, useRef } from 'react'
import { useTasks } from '@/lib/use-tasks'
import { useSettings } from '@/lib/use-settings'
import { format, parseISO, differenceInMinutes } from 'date-fns'
import { toast } from 'sonner'

export function NotificationHandler() {
  const { tasks, getTasksByDate } = useTasks()
  const { settings } = useSettings()
  const notifiedTasks = useRef<Set<string>>(new Set())

  useEffect(() => {
    if (!settings.taskReminders) return

    const checkNotifications = () => {
      const now = new Date()
      const todayStr = format(now, 'yyyy-MM-dd')
      const todayTasks = getTasksByDate(todayStr)

      todayTasks.forEach(task => {
        if (task.completed) return

        const [hours, minutes] = task.startTime.split(':').map(Number)
        const taskTime = new Date(now)
        taskTime.setHours(hours, minutes, 0, 0)

        const diff = differenceInMinutes(taskTime, now)
        const taskId = `${task.id}-${todayStr}`

        // Notify if task is starting in exactly 'reminderTime' minutes (or between 0 and reminderTime if not notified yet)
        if (diff <= settings.reminderTime && diff >= 0 && !notifiedTasks.current.has(taskId)) {
          toast.info(`Task Starting Soon: ${task.title}`, {
            description: `Starts at ${task.startTime}`,
            duration: 5000,
          })
          
          // Browser notification if permitted
          if (Notification.permission === 'granted') {
            new Notification(`Task Starting Soon: ${task.title}`, {
              body: `Starts at ${task.startTime}`,
              icon: '/icon.svg'
            })
          }

          notifiedTasks.current.add(taskId)
        }
      })
    }

    const interval = setInterval(checkNotifications, 30000) // Check every 30 seconds
    checkNotifications() // Initial check

    return () => clearInterval(interval)
  }, [tasks, settings, getTasksByDate])

  return null
}
