'use client'

import { useState } from 'react'
import { Task, CATEGORY_LABELS, CATEGORY_COLORS, DAY_LABELS } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Clock,
  Repeat,
  MoreVertical,
  Edit2,
  Trash2,
  Calendar,
  Briefcase,
  GraduationCap,
  User,
  Dumbbell,
  Users,
  MoreHorizontal,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface ScheduleListViewProps {
  tasks: Task[]
  onEditTask: (task: Task) => void
  onDeleteTask: (id: string) => void
}

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  work: Briefcase,
  class: GraduationCap,
  personal: User,
  health: Dumbbell,
  meeting: Users,
  other: MoreHorizontal,
}

export function ScheduleListView({ tasks, onEditTask, onDeleteTask }: ScheduleListViewProps) {
  const [filter, setFilter] = useState<string>('all')

  // Group tasks: recurring vs one-time
  const recurringTasks = tasks.filter(t => t.recurring?.enabled)
  const oneTimeTasks = tasks.filter(t => !t.recurring?.enabled)

  const filteredRecurring = filter === 'all' 
    ? recurringTasks 
    : recurringTasks.filter(t => t.category === filter)
  
  const filteredOneTime = filter === 'all'
    ? oneTimeTasks
    : oneTimeTasks.filter(t => t.category === filter)

  const formatDays = (days: number[]) => {
    if (days.length === 7) return 'Every day'
    if (days.length === 5 && !days.includes(0) && !days.includes(6)) return 'Weekdays'
    if (days.length === 2 && days.includes(0) && days.includes(6)) return 'Weekends'
    return days.map(d => DAY_LABELS[d]).join(', ')
  }

  const categories = ['all', 'work', 'class', 'personal', 'health', 'meeting', 'other']

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">My Schedules</h2>
          <p className="text-muted-foreground">Manage all your recurring and one-time schedules</p>
        </div>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-2">
        {categories.map(cat => (
          <Button
            key={cat}
            variant={filter === cat ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter(cat)}
            className="capitalize"
          >
            {cat === 'all' ? 'All' : CATEGORY_LABELS[cat as keyof typeof CATEGORY_LABELS] || cat}
          </Button>
        ))}
      </div>

      <ScrollArea className="h-[calc(100vh-280px)]">
        <div className="space-y-6 pr-4">
          {/* Recurring Schedules */}
          <Card className="border-border bg-card">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Repeat className="size-5 text-primary" />
                Recurring Schedules
                <Badge variant="secondary" className="ml-2">{filteredRecurring.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {filteredRecurring.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Repeat className="size-12 mx-auto mb-3 opacity-30" />
                  <p>No recurring schedules yet</p>
                  <p className="text-sm">{"Add schedules that repeat weekly"}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredRecurring.map((task, idx) => {
                    const Icon = CATEGORY_ICONS[task.category] || MoreHorizontal
                    return (
                      <div
                        key={`recurring-${task.id}-${idx}`}
                        className={cn(
                          'flex items-center gap-4 p-4 rounded-lg border border-border bg-background/50',
                          'hover:bg-accent/50 transition-colors'
                        )}
                      >
                        <div className={cn('size-10 rounded-lg flex items-center justify-center', CATEGORY_COLORS[task.category])}>
                          <Icon className="size-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-foreground truncate">{task.title}</h4>
                          <div className="flex flex-wrap items-center gap-2 mt-1 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock className="size-3.5" />
                              {task.startTime} - {task.endTime}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="size-3.5" />
                              {formatDays(task.recurring?.days || [])}
                            </span>
                          </div>
                        </div>
                        <Badge variant="outline" className="hidden sm:flex">
                          {CATEGORY_LABELS[task.category]}
                        </Badge>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="shrink-0">
                              <MoreVertical className="size-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => onEditTask(task)}>
                              <Edit2 className="size-4 mr-2" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => onDeleteTask(task.id)}
                              className="text-destructive focus:text-destructive"
                            >
                              <Trash2 className="size-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* One-time Schedules */}
          <Card className="border-border bg-card">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Calendar className="size-5 text-primary" />
                One-time Schedules
                <Badge variant="secondary" className="ml-2">{filteredOneTime.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {filteredOneTime.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Calendar className="size-12 mx-auto mb-3 opacity-30" />
                  <p>No one-time schedules yet</p>
                  <p className="text-sm">{"Add schedules for specific dates"}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredOneTime.map((task, idx) => {
                    const Icon = CATEGORY_ICONS[task.category] || MoreHorizontal
                    return (
                      <div
                        key={`onetime-${task.id}-${idx}`}
                        className={cn(
                          'flex items-center gap-4 p-4 rounded-lg border border-border bg-background/50',
                          'hover:bg-accent/50 transition-colors',
                          task.completed && 'opacity-60'
                        )}
                      >
                        <div className={cn('size-10 rounded-lg flex items-center justify-center', CATEGORY_COLORS[task.category])}>
                          <Icon className="size-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className={cn('font-medium text-foreground truncate', task.completed && 'line-through')}>
                            {task.title}
                          </h4>
                          <div className="flex flex-wrap items-center gap-2 mt-1 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock className="size-3.5" />
                              {task.startTime} - {task.endTime}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="size-3.5" />
                              {task.date}
                            </span>
                          </div>
                        </div>
                        <Badge variant="outline" className="hidden sm:flex">
                          {CATEGORY_LABELS[task.category]}
                        </Badge>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="shrink-0">
                              <MoreVertical className="size-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => onEditTask(task)}>
                              <Edit2 className="size-4 mr-2" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => onDeleteTask(task.id)}
                              className="text-destructive focus:text-destructive"
                            >
                              <Trash2 className="size-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </ScrollArea>
    </div>
  )
}
