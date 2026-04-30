'use client'

import useSWR from 'swr'
import { Task } from './types'
import { sampleTasks } from './sample-data'
import { format, parseISO, getDay, addDays } from 'date-fns'
import { useEffect } from 'react'
import { toast } from 'sonner'

const STORAGE_KEY = 'mytimeshift-tasks'

const fetcher = async (url: string): Promise<Task[]> => {
  const response = await fetch(url)
  if (!response.ok) throw new Error('Failed to fetch tasks')
  return response.json()
}

export function useTasks() {
  const { data: tasks = [], mutate, isLoading } = useSWR<Task[]>('/api/tasks', fetcher, {
    revalidateOnFocus: false,
  })

  // Migration from localStorage to Supabase (One-time)
  useEffect(() => {
    const migrateData = async () => {
      if (typeof window === 'undefined') return
      const stored = localStorage.getItem('mytimeshift-tasks')
      if (stored) {
        try {
          const localTasks = JSON.parse(stored)
          if (Array.isArray(localTasks) && localTasks.length > 0 && tasks.length === 0 && !isLoading) {
            console.log('Migrating local tasks to Supabase...')
            for (const task of localTasks) {
              const { id, ...taskData } = task
              await fetch('/api/tasks', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(taskData),
              })
            }
            localStorage.removeItem('mytimeshift-tasks')
            mutate()
          }
        } catch (e) {
          console.error('Migration failed', e)
        }
      }
    }
    migrateData()
  }, [tasks.length, isLoading, mutate])

  const addTask = async (task: Omit<Task, 'id'>) => {
    const tempId = `temp-${Date.now()}`
    const newTask = { ...task, id: tempId, completedDates: [] } as Task
    
    // Optimistic Update: Add to UI immediately
    await mutate([...tasks, newTask], false)
    
    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...task, completedDates: [] }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.details || 'Failed to add task')
      }

      const savedTask = await response.json()
      // Update with the real task from DB (which has a real ID)
      await mutate() 
      return savedTask
    } catch (error: any) {
      console.error('Add task failed:', error)
      
      // Error handling: Show descriptive message
      let errorMsg = 'Database နှင့် ချိတ်ဆက်၍မရပါ။ '
      if (error.message.includes('ECONNREFUSED')) {
        errorMsg += 'အင်တာနက်လိုင်း သို့မဟုတ် Database access ကို စစ်ဆေးပါ။'
      } else {
        errorMsg += error.message
      }
      
      toast.error(errorMsg, {
        duration: 5000,
      })

      // Rollback: Remove the optimistic task from UI
      await mutate() 
      throw error
    }
  }

  const updateTask = async (id: string, updates: Partial<Task>) => {
    const response = await fetch(`/api/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    })
    const updatedTask = await response.json()
    const updatedTasks = tasks.map(task =>
      task.id === id ? updatedTask : task
    )
    await mutate(updatedTasks, false)
  }

  const deleteTask = async (id: string) => {
    await fetch(`/api/tasks/${id}`, { method: 'DELETE' })
    const updatedTasks = tasks.filter(task => task.id !== id)
    await mutate(updatedTasks, false)
  }

  const toggleComplete = async (id: string, specificDate: string) => {
    const task = tasks.find(t => t.id === id)
    if (!task) return

    let updates: Partial<Task> = {}

    if (task.recurring?.enabled) {
      const completedDates = task.completedDates || []
      const isCompleted = completedDates.includes(specificDate)
      const newCompletedDates = isCompleted
        ? completedDates.filter(d => d !== specificDate)
        : [...completedDates, specificDate]
      updates = { completedDates: newCompletedDates }
    } else {
      updates = { completed: !task.completed }
    }

    await updateTask(id, updates)
  }

  const reorderTasks = async (activeId: string, overId: string, newStartTime: string, newEndTime: string) => {
    await updateTask(activeId, { startTime: newStartTime, endTime: newEndTime })
  }

  // Get tasks for a specific date, including recurring tasks
  const getTasksByDate = (date: string) => {
    const targetDate = parseISO(date)
    const dayOfWeek = getDay(targetDate)

    return tasks
      .filter(task => {
        // Non-recurring task - check exact date match
        if (!task.recurring?.enabled) {
          return task.date === date
        }
        // Recurring task - check if day of week matches
        return task.recurring.days.includes(dayOfWeek)
      })
      .map(task => {
        // For recurring tasks, set the display date to the current date 
        // and determine completion from completedDates
        if (task.recurring?.enabled) {
          return { 
            ...task, 
            date,
            completed: task.completedDates?.includes(date) || false
          }
        }
        return task
      })
      .sort((a, b) => a.startTime.localeCompare(b.startTime))
  }

  // Get tasks for a week view
  const getTasksForWeek = (weekStartDate: Date) => {
    const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStartDate, i))
    const tasksMap: Record<string, Task[]> = {}

    weekDays.forEach(day => {
      const dateStr = format(day, 'yyyy-MM-dd')
      tasksMap[dateStr] = getTasksByDate(dateStr)
    })

    return tasksMap
  }

  const getTodayStats = (date: string) => {
    const dayTasks = getTasksByDate(date)
    return {
      total: dayTasks.length,
      completed: dayTasks.filter(t => t.completed).length,
      percentage: dayTasks.length > 0 
        ? Math.round((dayTasks.filter(t => t.completed).length / dayTasks.length) * 100)
        : 0,
    }
  }

  // Get all unique categories used
  const getCategories = () => {
    const categories = new Set(tasks.map(t => t.category))
    return Array.from(categories)
  }

  // Get total hours scheduled for a date
  const getScheduledHours = (date: string) => {
    const dayTasks = getTasksByDate(date)
    return dayTasks.reduce((total, task) => {
      if (!task.startTime || !task.endTime) return total
      const start = task.startTime.split(':').map(Number)
      const end = task.endTime.split(':').map(Number)
      if (start.length !== 2 || end.length !== 2) return total
      const startMinutes = start[0] * 60 + start[1]
      const endMinutes = end[0] * 60 + end[1]
      return total + (endMinutes - startMinutes) / 60
    }, 0)
  }

  return {
    tasks,
    isLoading,
    addTask,
    updateTask,
    deleteTask,
    toggleComplete,
    reorderTasks,
    getTasksByDate,
    getTasksForWeek,
    getTodayStats,
    getCategories,
    getScheduledHours,
    mutate,
  }
}
