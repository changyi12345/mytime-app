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
    const topOffset = ((hours - 6) * 60 + minutes) * (60 / 60) // 60px per hour
    return topOffset
  }

  return (
    <div className="relative flex h-full">
      {/* Time labels */}
      <div className="w-16 shrink-0 border-r border-border">
        {HOURS.map(hour => (
          <div
            key={hour}
            className="h-[60px] pr-3 text-right text-xs text-muted-foreground"
          >
            {hour === 12 ? '12 PM' : hour > 12 ? `${hour - 12} PM` : `${hour} AM`}
          </div>
        ))}
      </div>

      {/* Timeline grid */}
      <div className="relative flex-1">
        {/* Hour lines */}
        {HOURS.map(hour => (
          <div
            key={hour}
            className="absolute left-0 right-0 border-t border-border/50"
            style={{ top: `${(hour - 6) * 60}px` }}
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
            <div className="relative z-10 px-2">
              {dayTasks.map(task => (
                <div
                  key={task.id}
                  className="absolute left-2 right-2"
                  style={{ top: `${getTaskPosition(task)}px` }}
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
  
  const topOffset = ((hours - 6) * 60 + minutes) * (60 / 60)
  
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
