'use client'

import { useMemo, useState, useEffect } from 'react'
import { format, startOfWeek, addDays, isSameDay, isToday } from 'date-fns'
import { Task } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { MoreHorizontal, Pencil, Trash2, Clock } from 'lucide-react'

interface WeekViewProps {
  date: Date
  tasks: Task[]
  onToggleComplete: (id: string) => void
  onEditTask: (task: Task) => void
  onDeleteTask: (id: string) => void
}

const HOURS = Array.from({ length: 16 }, (_, i) => i + 6) // 6 AM to 9 PM

export function WeekView({
  date,
  tasks,
  onToggleComplete,
  onEditTask,
  onDeleteTask,
}: WeekViewProps) {
  const weekStart = startOfWeek(date, { weekStartsOn: 1 }) // Monday
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  const getTasksForDay = (dayDate: Date) => {
    const dayStr = format(dayDate, 'yyyy-MM-dd')
    return tasks
      .filter(t => t.date === dayStr)
      .sort((a, b) => a.startTime.localeCompare(b.startTime))
  }

  const getTaskPosition = (task: Task) => {
    if (!task.startTime) return 0
    const [hours, minutes] = task.startTime.split(':').map(Number)
    return ((hours - 6) * 60 + minutes) * (60 / 60)
  }

  const getTaskHeight = (task: Task) => {
    if (!task.startTime || !task.endTime) return 40
    const start = task.startTime.split(':').map(Number)
    const end = task.endTime.split(':').map(Number)
    if (start.length !== 2 || end.length !== 2) return 40
    const startMinutes = start[0] * 60 + start[1]
    const endMinutes = end[0] * 60 + end[1]
    return Math.max(((endMinutes - startMinutes) / 60) * 60, 40)
  }

  return (
    <div className="flex h-full flex-col">
      {/* Week header */}
      <div className="flex border-b border-border">
        <div className="w-16 shrink-0" />
        {weekDays.map(day => (
          <div
            key={day.toISOString()}
            className={cn(
              'flex-1 border-l border-border p-2 text-center',
              isToday(day) && 'bg-primary/5'
            )}
          >
            <p className="text-xs text-muted-foreground uppercase">
              {format(day, 'EEE')}
            </p>
            <p
              className={cn(
                'mt-1 inline-flex size-8 items-center justify-center rounded-full text-sm font-medium',
                isToday(day) && 'bg-primary text-primary-foreground'
              )}
            >
              {format(day, 'd')}
            </p>
          </div>
        ))}
      </div>

      {/* Time grid */}
      <div className="relative flex flex-1 overflow-auto">
        {/* Time labels */}
        <div className="w-16 shrink-0 border-r border-border">
          {HOURS.map(hour => (
            <div
              key={hour}
              className="h-[60px] pr-3 text-right text-xs text-muted-foreground"
            >
              {format(new Date().setHours(hour, 0), 'h a')}
            </div>
          ))}
        </div>

        {/* Days columns */}
        <div className="relative flex flex-1">
          {weekDays.map(day => {
            const dayTasks = getTasksForDay(day)
            return (
              <div
                key={day.toISOString()}
                className={cn(
                  'relative flex-1 border-l border-border',
                  isToday(day) && 'bg-primary/5'
                )}
              >
                {/* Hour lines */}
                {HOURS.map(hour => (
                  <div
                    key={hour}
                    className="absolute left-0 right-0 border-t border-border/30"
                    style={{ top: `${(hour - 6) * 60}px` }}
                  />
                ))}

                {/* Tasks */}
                {dayTasks.map(task => (
                  <WeekTaskBlock
                    key={task.id}
                    task={task}
                    top={getTaskPosition(task)}
                    height={getTaskHeight(task)}
                    onToggleComplete={onToggleComplete}
                    onEdit={onEditTask}
                    onDelete={onDeleteTask}
                  />
                ))}
              </div>
            )
          })}

          {/* Current time indicator */}
          <WeekCurrentTimeIndicator weekDays={weekDays} />
        </div>
      </div>
    </div>
  )
}

interface WeekTaskBlockProps {
  task: Task
  top: number
  height: number
  onToggleComplete: (id: string) => void
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
}

function WeekTaskBlock({ task, top, height, onToggleComplete, onEdit, onDelete }: WeekTaskBlockProps) {
  return (
    <div
      className={cn(
        'group absolute left-1 right-1 rounded-md p-1.5 text-xs transition-all',
        task.color,
        task.completed && 'opacity-60'
      )}
      style={{ top: `${top}px`, height: `${height}px` }}
    >
      <div className="flex items-start justify-between gap-1">
        <div className="flex items-start gap-1.5 min-w-0 flex-1">
          <Checkbox
            checked={task.completed}
            onCheckedChange={() => onToggleComplete(task.id)}
            className="size-3 mt-0.5 border-foreground/30"
          />
          <span
            className={cn(
              'font-medium text-foreground/90 truncate leading-tight',
              task.completed && 'line-through'
            )}
          >
            {task.title}
          </span>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              className="opacity-0 group-hover:opacity-100 size-5 shrink-0"
            >
              <MoreHorizontal className="size-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(task)}>
              <Pencil className="mr-2 size-3" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onDelete(task.id)} className="text-destructive">
              <Trash2 className="mr-2 size-3" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {height > 50 && (
        <div className="flex items-center gap-1 mt-1 text-foreground/60">
          <Clock className="size-2.5" />
          <span>{task.startTime}</span>
        </div>
      )}
    </div>
  )
}

function WeekCurrentTimeIndicator({ weekDays }: { weekDays: Date[] }) {
  const [mounted, setMounted] = useState(false)
  const [time, setTime] = useState({ hours: 0, minutes: 0 })

  useEffect(() => {
    setMounted(true)
    const updateTime = () => {
      const now = new Date()
      setTime({ hours: now.getHours(), minutes: now.getMinutes() })
    }
    updateTime()
    const interval = setInterval(updateTime, 60000)
    return () => clearInterval(interval)
  }, [])

  if (!mounted) return null

  const { hours, minutes } = time
  
  if (hours < 6 || hours > 21) return null
  
  const todayIndex = weekDays.findIndex(d => isToday(d))
  if (todayIndex === -1) return null
  
  const topOffset = ((hours - 6) * 60 + minutes) * (60 / 60)
  const leftPercent = (todayIndex / 7) * 100
  const widthPercent = 100 / 7
  
  return (
    <div
      className="absolute z-20 flex items-center"
      style={{
        top: `${topOffset}px`,
        left: `${leftPercent}%`,
        width: `${widthPercent}%`,
      }}
    >
      <div className="size-2 rounded-full bg-destructive" />
      <div className="flex-1 h-0.5 bg-destructive/50" />
    </div>
  )
}
