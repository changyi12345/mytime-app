'use client'

import useSWR from 'swr'
import { Task } from './types'
import { sampleTasks } from './sample-data'
import { format, parseISO, getDay, addDays } from 'date-fns'
import { useEffect } from 'react'

const STORAGE_KEY = 'mytimeshift-tasks'

const fetcher = (): Task[] => {
  if (typeof window === 'undefined') return sampleTasks
  const stored = localStorage.getItem(STORAGE_KEY)
  return stored ? JSON.parse(stored) : sampleTasks
}

export function useTasks() {
  const { data: tasks = [], mutate, isLoading } = useSWR<Task[]>(STORAGE_KEY, fetcher, {
    fallbackData: sampleTasks,
    revalidateOnFocus: false,
  })

  // Sync with localStorage whenever tasks change
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
    }
  }, [tasks])

  const addTask = async (task: Omit<Task, 'id'>) => {
    const newTask: Task = {
      ...task,
      id: Date.now().toString(),
      completedDates: [],
    }
    const updatedTasks = [...tasks, newTask]
    await mutate(updatedTasks, false)
    return newTask
  }

  const updateTask = async (id: string, updates: Partial<Task>) => {
    const updatedTasks = tasks.map(task =>
      task.id === id ? { ...task, ...updates } : task
    )
    await mutate(updatedTasks, false)
  }

  const deleteTask = async (id: string) => {
    const updatedTasks = tasks.filter(task => task.id !== id)
    await mutate(updatedTasks, false)
  }

  const toggleComplete = async (id: string, specificDate: string) => {
    const updatedTasks = tasks.map(task => {
      if (task.id !== id) return task

      if (task.recurring?.enabled) {
        const completedDates = task.completedDates || []
        const isCompleted = completedDates.includes(specificDate)
        const newCompletedDates = isCompleted
          ? completedDates.filter(d => d !== specificDate)
          : [...completedDates, specificDate]
        return { ...task, completedDates: newCompletedDates }
      } else {
        return { ...task, completed: !task.completed }
      }
    })
    await mutate(updatedTasks, false)
  }

  const reorderTasks = async (activeId: string, overId: string, newStartTime: string, newEndTime: string) => {
    const updatedTasks = tasks.map(task =>
      task.id === activeId
        ? { ...task, startTime: newStartTime, endTime: newEndTime }
        : task
    )
    await mutate(updatedTasks, false)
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
      const start = task.startTime.split(':').map(Number)
      const end = task.endTime.split(':').map(Number)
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
