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

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'group relative flex flex-col rounded-2xl border border-transparent p-3 transition-all duration-300 h-full',
        task.color,
        isDragging ? 'z-50 scale-[1.02] shadow-2xl opacity-90 rotate-1' : 'hover:border-foreground/10 hover:shadow-lg hover:-translate-y-0.5',
        task.completed && 'opacity-60 grayscale-[0.5]'
      )}
    >
      {/* Drag handle */}
      <div
        {...attributes}
        {...listeners}
        className="absolute left-1.5 top-1/2 -translate-y-1/2 cursor-grab opacity-0 group-hover:opacity-100 transition-opacity active:cursor-grabbing"
      >
        <GripVertical className="size-4 text-foreground/40" />
      </div>

      <div className="flex items-start justify-between gap-2 pl-5">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <div className="relative mt-1">
            <Checkbox
              checked={task.completed}
              onCheckedChange={() => onToggleComplete(task.id)}
              className="size-4 rounded-full border-foreground/30 data-[state=checked]:bg-foreground data-[state=checked]:border-foreground transition-all duration-300"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h3
              className={cn(
                'font-bold text-foreground/90 truncate tracking-tight',
                task.completed && 'line-through opacity-70'
              )}
            >
              {task.title}
            </h3>
            <p className="text-[11px] font-medium text-foreground/60 mt-1 line-clamp-2 leading-tight">
              {task.description}
            </p>
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              className="opacity-0 group-hover:opacity-100 transition-all shrink-0 hover:bg-foreground/10 size-7"
            >
              <MoreHorizontal className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="rounded-xl border-border/50 shadow-xl">
            <DropdownMenuItem onClick={() => onEdit(task)} className="rounded-lg gap-2 cursor-pointer">
              <Pencil className="size-3.5" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onDelete(task.id)}
              className="text-destructive focus:text-destructive rounded-lg gap-2 cursor-pointer"
            >
              <Trash2 className="size-3.5" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Footer info */}
      <div className="mt-auto flex items-center justify-between pl-5 pt-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-foreground/5 text-[10px] font-bold text-foreground/60">
            <Clock className="size-3" />
            <span>{task.startTime}</span>
          </div>
          <span className="text-[10px] font-black uppercase tracking-wider text-foreground/40">
            {CATEGORY_LABELS[task.category]}
          </span>
        </div>
        <div
          className={cn(
            'size-2 rounded-full shadow-sm',
            PRIORITY_COLORS[task.priority]
          )}
        />
      </div>
    </div>
  )
}
