'use client'

import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Task, TaskCategory, TaskPriority, CATEGORY_COLORS, CATEGORY_LABELS, DAY_LABELS } from '@/lib/types'
import { cn } from '@/lib/utils'

interface TaskDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  task?: Task | null
  currentDate: Date
  onSave: (task: Omit<Task, 'id'>) => void
  onUpdate: (id: string, updates: Partial<Task>) => void
}

const categories: TaskCategory[] = ['work', 'class', 'personal', 'health', 'meeting', 'other']
const priorities: TaskPriority[] = ['low', 'medium', 'high']

export function TaskDialog({
  open,
  onOpenChange,
  task,
  currentDate,
  onSave,
  onUpdate,
}: TaskDialogProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<TaskCategory>('work')
  const [priority, setPriority] = useState<TaskPriority>('medium')
  const [startTime, setStartTime] = useState('09:00')
  const [endTime, setEndTime] = useState('17:00')
  const [date, setDate] = useState('')
  const [isRecurring, setIsRecurring] = useState(false)
  const [recurringDays, setRecurringDays] = useState<number[]>([1, 2, 3, 4, 5]) // Mon-Fri default

  useEffect(() => {
    if (task) {
      setTitle(task.title)
      setDescription(task.description)
      setCategory(task.category)
      setPriority(task.priority)
      setStartTime(task.startTime)
      setEndTime(task.endTime)
      setDate(task.date)
      setIsRecurring(task.recurring?.enabled ?? false)
      setRecurringDays(task.recurring?.days ?? [1, 2, 3, 4, 5])
    } else {
      setTitle('')
      setDescription('')
      setCategory('work')
      setPriority('medium')
      setStartTime('09:00')
      setEndTime('17:00')
      setDate(format(currentDate, 'yyyy-MM-dd'))
      setIsRecurring(false)
      setRecurringDays([1, 2, 3, 4, 5])
    }
  }, [task, currentDate, open])

  const toggleDay = (day: number) => {
    setRecurringDays(prev =>
      prev.includes(day)
        ? prev.filter(d => d !== day)
        : [...prev, day].sort()
    )
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    const taskData = {
      title,
      description,
      category,
      priority,
      color: CATEGORY_COLORS[category],
      startTime,
      endTime,
      date,
      completed: task?.completed ?? false,
      recurring: isRecurring ? { enabled: true, days: recurringDays } : undefined,
    }

    if (task) {
      onUpdate(task.id, taskData)
    } else {
      onSave(taskData)
    }
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{task ? 'Edit Schedule' : 'Add New Schedule'}</DialogTitle>
          <DialogDescription>
            {task ? 'Update your schedule details below.' : 'Add your work hours, classes, or activities.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g., Office Work, English Class, Gym"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (optional)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Add notes or details"
              rows={2}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select value={category} onValueChange={(v: TaskCategory) => setCategory(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(cat => (
                    <SelectItem key={cat} value={cat}>
                      <div className="flex items-center gap-2">
                        <div className={cn('size-3 rounded-full', CATEGORY_COLORS[cat])} />
                        {CATEGORY_LABELS[cat]}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="priority">Priority</Label>
              <Select value={priority} onValueChange={(v: TaskPriority) => setPriority(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {priorities.map(p => (
                    <SelectItem key={p} value={p} className="capitalize">
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startTime">Start Time</Label>
              <Input
                id="startTime"
                type="time"
                value={startTime}
                onChange={e => setStartTime(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endTime">End Time</Label>
              <Input
                id="endTime"
                type="time"
                value={endTime}
                onChange={e => setEndTime(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Recurring toggle */}
          <div className="flex items-center justify-between rounded-lg border border-border p-3">
            <div>
              <Label htmlFor="recurring" className="font-medium">Repeat Weekly</Label>
              <p className="text-sm text-muted-foreground">Set days for recurring schedule</p>
            </div>
            <Switch
              id="recurring"
              checked={isRecurring}
              onCheckedChange={setIsRecurring}
            />
          </div>

          {/* Day selector for recurring */}
          {isRecurring ? (
            <div className="space-y-2">
              <Label>Select Days</Label>
              <div className="flex gap-2 flex-wrap">
                {[0, 1, 2, 3, 4, 5, 6].map(day => (
                  <Button
                    key={day}
                    type="button"
                    variant={recurringDays.includes(day) ? 'default' : 'outline'}
                    size="sm"
                    className="min-w-[3rem]"
                    onClick={() => toggleDay(day)}
                  >
                    {DAY_LABELS[day]}
                  </Button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                required
              />
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{task ? 'Save Changes' : 'Add Schedule'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
