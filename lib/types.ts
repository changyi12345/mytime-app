export type TaskCategory = 'work' | 'class' | 'personal' | 'health' | 'meeting' | 'other'
export type TaskPriority = 'low' | 'medium' | 'high'
export type ViewMode = 'day' | 'week'

export interface Task {
  id: string
  title: string
  description: string
  category: TaskCategory
  priority: TaskPriority
  color: string
  startTime: string // HH:mm format
  endTime: string // HH:mm format
  date: string // YYYY-MM-DD format
  completed: boolean
  completedDates?: string[] // For recurring tasks: list of YYYY-MM-DD
  recurring?: {
    enabled: boolean
    days: number[] // 0 = Sunday, 1 = Monday, etc.
  }
}

export interface DayStats {
  date: string
  total: number
  completed: number
}

export const CATEGORY_COLORS: Record<TaskCategory, string> = {
  work: 'bg-task-blue',
  class: 'bg-task-purple',
  personal: 'bg-task-green',
  health: 'bg-task-orange',
  meeting: 'bg-task-pink',
  other: 'bg-task-cyan',
}

export const CATEGORY_LABELS: Record<TaskCategory, string> = {
  work: 'Work',
  class: 'Class/Training',
  personal: 'Personal',
  health: 'Health/Gym',
  meeting: 'Meeting',
  other: 'Other',
}

export const PRIORITY_COLORS: Record<TaskPriority, string> = {
  low: 'bg-emerald-500',
  medium: 'bg-amber-500',
  high: 'bg-red-500',
}

export const DAY_LABELS: Record<number, string> = {
  0: 'Sun',
  1: 'Mon',
  2: 'Tue',
  3: 'Wed',
  4: 'Thu',
  5: 'Fri',
  6: 'Sat',
}
