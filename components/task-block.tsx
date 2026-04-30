'use client'

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Task, CATEGORY_LABELS, PRIORITY_COLORS } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { MoreHorizontal, Pencil, Trash2, GripVertical, Clock } from 'lucide-react'

interface TaskBlockProps {
  task: Task
  onToggleComplete: (id: string) => void
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
}

export function TaskBlock({ task, onToggleComplete, onEdit, onDelete }: TaskBlockProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  // Calculate height based on duration
  const startMinutes = parseInt(task.startTime.split(':')[0]) * 60 + parseInt(task.startTime.split(':')[1])
  const endMinutes = parseInt(task.endTime.split(':')[0]) * 60 + parseInt(task.endTime.split(':')[1])
  const durationMinutes = endMinutes - startMinutes
  const heightPx = Math.max((durationMinutes / 60) * 60, 48) // 60px per hour, min 48px

  return (
    <div
      ref={setNodeRef}
      style={{ ...style, height: `${heightPx}px` }}
      className={cn(
        'group relative flex flex-col rounded-lg border border-transparent p-3 transition-all',
        task.color,
        isDragging ? 'z-50 scale-105 shadow-xl opacity-90' : 'hover:border-foreground/10',
        task.completed && 'opacity-60'
      )}
    >
      {/* Drag handle */}
      <div
        {...attributes}
        {...listeners}
        className="absolute left-1 top-1/2 -translate-y-1/2 cursor-grab opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <GripVertical className="size-4 text-foreground/50" />
      </div>

      <div className="flex items-start justify-between gap-2 pl-4">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <Checkbox
            checked={task.completed}
            onCheckedChange={() => onToggleComplete(task.id)}
            className="mt-0.5 border-foreground/30 data-[state=checked]:bg-foreground/20"
          />
          <div className="min-w-0 flex-1">
            <h3
              className={cn(
                'font-medium text-foreground/90 truncate',
                task.completed && 'line-through'
              )}
            >
              {task.title}
            </h3>
            {heightPx > 60 && (
              <p className="text-xs text-foreground/60 mt-1 line-clamp-2">
                {task.description}
              </p>
            )}
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
            >
              <MoreHorizontal className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(task)}>
              <Pencil className="mr-2 size-4" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onDelete(task.id)}
              className="text-destructive"
            >
              <Trash2 className="mr-2 size-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Footer info */}
      <div className="mt-auto flex items-center gap-3 pl-4 pt-2">
        <div className="flex items-center gap-1 text-xs text-foreground/60">
          <Clock className="size-3" />
          <span>
            {task.startTime} - {task.endTime}
          </span>
        </div>
        <span className="text-xs text-foreground/60 capitalize">
          {CATEGORY_LABELS[task.category]}
        </span>
        <div
          className={cn(
            'size-2 rounded-full',
            PRIORITY_COLORS[task.priority]
          )}
        />
      </div>
    </div>
  )
}
