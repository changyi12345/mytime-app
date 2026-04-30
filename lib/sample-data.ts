import { Task, DayStats } from './types'
import { format, subDays } from 'date-fns'

// Empty initial tasks - user will add their own
export const sampleTasks: Task[] = []

export const generateWeekStats = (): DayStats[] => {
  const stats: DayStats[] = []
  for (let i = 6; i >= 0; i--) {
    const date = format(subDays(new Date(), i), 'yyyy-MM-dd')
    stats.push({
      date,
      total: 0,
      completed: 0,
    })
  }
  return stats
}
