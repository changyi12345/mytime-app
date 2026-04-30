'use client'

import { useMemo, useState, useEffect } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { Task } from '@/lib/types'
import { TaskBlock } from './task-block'
import { cn } from '@/lib/utils'

interface DayViewProps {
  date: Date
  tasks: Task[]
  onToggleComplete: (id: string) => void
  onEditTask: (task: Task) => void
  onDeleteTask: (id: string) => void
  onReorderTasks: (activeId: string, overId: string, newStart: string, newEnd: string) => void
}

const HOURS = Array.from({ length: 16 }, (_, i) => i + 6) // 6 AM to 9 PM

export function DayView({
  date,
  tasks,
  onToggleComplete,
  onEditTask,
  onDeleteTask,
  onReorderTasks,
}: DayViewProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor)
  )

  // Tasks are already filtered by date from parent
  const dayTasks = useMemo(
    () => [...tasks].sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [tasks]
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const activeTask = dayTasks.find(t => t.id === active.id)
    const overTask = dayTasks.find(t => t.id === over.id)
    if (!activeTask || !overTask) return

    // Swap times
    onReorderTasks(
      activeTask.id,
      overTask.id,
      overTask.startTime,
      overTask.endTime
    )
  }

  const getTaskPosition = (task: Task) => {
    const [hours, minutes] = task.startTime.split(':').map(Number)
    return ((hours - 6) * 60 + minutes) * (80 / 60)
  }

  const getTaskHeight = (task: Task) => {
    if (!task.startTime || !task.endTime) return 40
    const start = task.startTime.split(':').map(Number)
    const end = task.endTime.split(':').map(Number)
    if (start.length !== 2 || end.length !== 2) return 40
    const startMinutes = start[0] * 60 + start[1]
    const endMinutes = end[0] * 60 + end[1]
    return Math.max(((endMinutes - startMinutes) / 60) * 80, 40)
  }

  return (
    <div className="relative flex bg-background/30" style={{ height: '1280px' }}>
      {/* Time labels */}
      <div className="w-20 shrink-0 border-r border-border/50 bg-muted/20">
        {HOURS.map(hour => (
          <div
            key={hour}
            className="h-[80px] pr-4 text-right flex flex-col justify-start pt-2"
          >
            <span className="text-[11px] font-black text-foreground/70 tracking-tighter uppercase">
              {hour === 12 ? '12 PM' : hour > 12 ? `${hour - 12} PM` : `${hour} AM`}
            </span>
            <span className="text-[9px] font-bold text-muted-foreground/50 tracking-widest mt-0.5">
              :00
            </span>
          </div>
        ))}
      </div>

      {/* Timeline grid */}
      <div className="relative flex-1 min-w-[300px]">
        {/* Hour lines */}
        {HOURS.map(hour => (
          <div
            key={hour}
            className="absolute left-0 right-0 border-t border-border/30 flex items-center"
            style={{ top: `${(hour - 6) * 80}px` }}
          >
            <div className="w-full h-px bg-gradient-to-r from-border/50 via-border/20 to-transparent" />
          </div>
        ))}

        {/* Half-hour dashed lines */}
        {HOURS.map(hour => (
          <div
            key={`half-${hour}`}
            className="absolute left-0 right-0 border-t border-dashed border-border/10"
            style={{ top: `${(hour - 6) * 80 + 40}px` }}
          />
        ))}

        {/* Current time indicator */}
        <CurrentTimeIndicator />

        {/* Tasks */}
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={dayTasks.map(t => t.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="relative z-10 h-full">
              {dayTasks.map(task => (
                <div
                  key={task.id}
                  className="absolute left-3 right-6 transition-all duration-500"
                  style={{ 
                    top: `${getTaskPosition(task)}px`,
                    height: `${getTaskHeight(task)}px`,
                    zIndex: task.priority === 'high' ? 20 : 10
                  }}
                >
                  <TaskBlock
                    task={task}
                    onToggleComplete={onToggleComplete}
                    onEdit={onEditTask}
                    onDelete={onDeleteTask}
                  />
                </div>
              ))}
            </div>
          </SortableContext>
        </DndContext>

        {/* Empty state */}
        {dayTasks.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <div className="size-16 rounded-full bg-muted/50 flex items-center justify-center">
              <svg className="size-8 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6v6l4 2m6-2a10 10 0 11-20 0 10 10 0 0120 0z" />
              </svg>
            </div>
            <div className="text-center">
              <p className="font-medium text-foreground">{"No schedules yet"}</p>
              <p className="text-sm text-muted-foreground mt-1">{"Click '+' button to add your work hours, classes, etc."}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function CurrentTimeIndicator() {
  const [mounted, setMounted] = useState(false)
  const [time, setTime] = useState({ hours: 0, minutes: 0 })

  useEffect(() => {
    setMounted(true)
    const updateTime = () => {
      const now = new Date()
      setTime({ hours: now.getHours(), minutes: now.getMinutes() })
    }
    updateTime()
    const interval = setInterval(updateTime, 60000) // Update every minute
    return () => clearInterval(interval)
  }, [])

  // Don't render on server to avoid hydration mismatch
  if (!mounted) return null
  
  const { hours, minutes } = time
  
  // Only show if within visible hours (6 AM - 9 PM)
  if (hours < 6 || hours > 21) return null
  
  const topOffset = ((hours - 6) * 60 + minutes) * (80 / 60)
  
  return (
    <div
      className="absolute left-0 right-0 z-20 flex items-center"
      style={{ top: `${topOffset}px` }}
    >
      <div className="size-2 rounded-full bg-destructive" />
      <div className="flex-1 h-0.5 bg-destructive/50" />
    </div>
  )
}
