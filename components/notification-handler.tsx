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

    const playNotificationSound = () => {
      if (!settings.soundEffects) return
      try {
        const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3')
        audio.play().catch(e => console.log('Audio play failed:', e))
      } catch (e) {
        console.log('Audio setup failed:', e)
      }
    }

    const checkNotifications = () => {
      const now = new Date()
      const todayStr = format(now, 'yyyy-MM-dd')
      const todayTasks = getTasksByDate(todayStr)

      todayTasks.forEach(task => {
        if (task.completed || !task.startTime) return

        const [hours, minutes] = task.startTime.split(':').map(Number)
        const taskTime = new Date(now)
        taskTime.setHours(hours, minutes, 0, 0)

        const diff = differenceInMinutes(taskTime, now)
        const taskId = `${task.id}-${todayStr}`

        // Notify if task is starting within the reminder window (default 5 min)
        // We notify once per task per day
        if (diff <= settings.reminderTime && diff >= 0 && !notifiedTasks.current.has(taskId)) {
          toast.info(`Task Starting Soon: ${task.title}`, {
            description: `Starts at ${task.startTime}`,
            duration: 8000,
            action: {
              label: 'View',
              onClick: () => console.log('View task clicked'),
            },
          })
          
          playNotificationSound()

          // Browser notification
          if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
            const noti = new Notification(`MyTimeShift: ${task.title}`, {
              body: `Scheduled for ${task.startTime}. Get ready!`,
              icon: '/icon.svg',
              tag: taskId, // Prevents duplicate notifications for the same task
              requireInteraction: true,
            })
            noti.onclick = () => {
              window.focus()
              noti.close()
            }
          }

          notifiedTasks.current.add(taskId)
        }
      })
    }

    // Check every 10 seconds for higher precision
    const interval = setInterval(checkNotifications, 10000)
    checkNotifications()

    return () => clearInterval(interval)
  }, [tasks, settings, getTasksByDate])

  return null
}
