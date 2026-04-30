'use client'

import { useState, useEffect } from 'react'
import { Task, CATEGORY_LABELS, CATEGORY_COLORS } from '@/lib/types'
import { useSettings } from '@/lib/use-settings'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Bell,
  BellOff,
  Clock,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Briefcase,
  GraduationCap,
  User,
  Dumbbell,
  Users,
  MoreHorizontal,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { format, isToday, isTomorrow, addMinutes, parseISO, differenceInMinutes } from 'date-fns'

interface RemindersViewProps {
  tasks: Task[]
  onNavigateToSchedule?: () => void
}

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  work: Briefcase,
  class: GraduationCap,
  personal: User,
  health: Dumbbell,
  meeting: Users,
  other: MoreHorizontal,
}

interface UpcomingTask extends Task {
  minutesUntil: number
  dateLabel: string
}

export function RemindersView({ tasks, onNavigateToSchedule }: RemindersViewProps) {
  const { settings, updateSettings } = useSettings()
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date())
    }, 60000) // Update every minute
    return () => clearInterval(interval)
  }, [])

  // Check if browser supports notifications
  const supportsNotifications = typeof window !== 'undefined' && 'Notification' in window

  const handleToggleNotifications = async () => {
    if (!supportsNotifications) return

    if (!settings.taskReminders) {
      try {
        const permission = await Notification.requestPermission()
        if (permission === 'granted') {
          updateSettings({ taskReminders: true })
          toast.success('Notifications enabled!')
          new Notification('MyTimeShift', {
            body: 'You will now receive task reminders.',
            icon: '/icon.svg'
          })
        } else if (permission === 'denied') {
          toast.error('Notification permission denied. Please enable it in your browser settings.')
        }
      } catch (error) {
        console.error('Error requesting notification permission:', error)
      }
    } else {
      updateSettings({ taskReminders: false })
      toast.info('Notifications disabled.')
    }
  }

  // Get upcoming tasks (today and tomorrow)
  const getUpcomingTasks = (): UpcomingTask[] => {
    const now = currentTime
    const todayStr = format(now, 'yyyy-MM-dd')
    const tomorrowStr = format(addMinutes(now, 24 * 60), 'yyyy-MM-dd')

    const upcoming: UpcomingTask[] = []

    tasks.forEach(task => {
      // Check if task is for today or tomorrow
      const taskDates: string[] = []
      
      if (task.recurring?.enabled) {
        const todayDayOfWeek = now.getDay()
        const tomorrowDayOfWeek = (todayDayOfWeek + 1) % 7
        
        if (task.recurring.days.includes(todayDayOfWeek)) {
          taskDates.push(todayStr)
        }
        if (task.recurring.days.includes(tomorrowDayOfWeek)) {
          taskDates.push(tomorrowStr)
        }
      } else {
        if (task.date === todayStr || task.date === tomorrowStr) {
          taskDates.push(task.date)
        }
      }

      taskDates.forEach(dateStr => {
        if (!task.startTime) return
        const [hours, minutes] = task.startTime.split(':').map(Number)
        const taskDateTime = new Date(parseISO(dateStr))
        taskDateTime.setHours(hours, minutes, 0, 0)
        
        const minutesUntil = differenceInMinutes(taskDateTime, now)
        
        // Only include tasks that haven't passed yet or are within last 30 min
        if (minutesUntil > -30) {
          const dateLabel = dateStr === todayStr 
            ? 'Today' 
            : dateStr === tomorrowStr 
              ? 'Tomorrow' 
              : dateStr

          upcoming.push({
            ...task,
            date: dateStr,
            minutesUntil,
            dateLabel,
          })
        }
      })
    })

    return upcoming.sort((a, b) => a.minutesUntil - b.minutesUntil)
  }

  const upcomingTasks = getUpcomingTasks()

  // Categorize by urgency
  const urgentTasks = upcomingTasks.filter(t => t.minutesUntil <= 30 && t.minutesUntil > -30)
  const soonTasks = upcomingTasks.filter(t => t.minutesUntil > 30 && t.minutesUntil <= 120)
  const laterTasks = upcomingTasks.filter(t => t.minutesUntil > 120)

  const formatTimeUntil = (minutes: number) => {
    if (minutes < 0) return 'Started'
    if (minutes === 0) return 'Now'
    if (minutes < 60) return `${minutes}min`
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    if (hours < 24) return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`
    return `${Math.floor(hours / 24)}d`
  }

  const TaskItem = ({ task }: { task: UpcomingTask }) => {
    const Icon = CATEGORY_ICONS[task.category] || MoreHorizontal
    const isUrgent = task.minutesUntil <= 30 && task.minutesUntil > -30
    const isStarted = task.minutesUntil < 0

    return (
      <div
        className={cn(
          'flex items-center gap-4 p-4 rounded-lg border transition-colors',
          isStarted 
            ? 'border-amber-500/50 bg-amber-500/10' 
            : isUrgent 
              ? 'border-destructive/50 bg-destructive/10' 
              : 'border-border bg-background/50 hover:bg-accent/50'
        )}
      >
        <div className={cn('size-10 rounded-lg flex items-center justify-center shrink-0', CATEGORY_COLORS[task.category])}>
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
              {task.dateLabel}
            </span>
          </div>
        </div>
        <div className="text-right shrink-0">
          <Badge 
            variant={isStarted ? 'default' : isUrgent ? 'destructive' : 'secondary'}
            className="font-mono"
          >
            {formatTimeUntil(task.minutesUntil)}
          </Badge>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Reminders</h2>
          <p className="text-muted-foreground">Keep track of your upcoming schedules</p>
        </div>
        
        {/* Notification Toggle */}
        <Card className="border-border bg-card">
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex items-center gap-3">
              {settings.taskReminders ? (
                <Bell className="size-5 text-primary" />
              ) : (
                <BellOff className="size-5 text-muted-foreground" />
              )}
              <div className="text-sm">
                <p className="font-medium">Push Notifications</p>
                <p className="text-muted-foreground text-xs">
                  {settings.taskReminders ? 'Enabled' : 'Disabled'}
                </p>
              </div>
            </div>
            <Switch
              checked={settings.taskReminders}
              onCheckedChange={handleToggleNotifications}
              disabled={!supportsNotifications}
            />
          </CardContent>
        </Card>
      </div>

      <ScrollArea className="h-[calc(100vh-280px)]">
        <div className="space-y-6 pr-4">
          {/* Urgent - Starting Soon */}
          {urgentTasks.length > 0 && (
            <Card className="border-destructive/50 bg-card">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg text-destructive">
                  <AlertTriangle className="size-5" />
                  Starting Soon
                  <Badge variant="destructive" className="ml-2">{urgentTasks.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {urgentTasks.map((task, idx) => (
                  <TaskItem key={`urgent-${task.id}-${task.date}-${idx}`} task={task} />
                ))}
              </CardContent>
            </Card>
          )}

          {/* Coming Up (within 2 hours) */}
          {soonTasks.length > 0 && (
            <Card className="border-border bg-card">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Clock className="size-5 text-amber-500" />
                  Coming Up
                  <Badge variant="secondary" className="ml-2">{soonTasks.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {soonTasks.map((task, idx) => (
                  <TaskItem key={`soon-${task.id}-${task.date}-${idx}`} task={task} />
                ))}
              </CardContent>
            </Card>
          )}

          {/* Later Today & Tomorrow */}
          {laterTasks.length > 0 && (
            <Card className="border-border bg-card">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Calendar className="size-5 text-primary" />
                  Later
                  <Badge variant="secondary" className="ml-2">{laterTasks.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {laterTasks.slice(0, 10).map((task, idx) => (
                  <TaskItem key={`later-${task.id}-${task.date}-${idx}`} task={task} />
                ))}
                {laterTasks.length > 10 && (
                  <p className="text-sm text-muted-foreground text-center py-2">
                    +{laterTasks.length - 10} more schedules
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {/* Empty State */}
          {upcomingTasks.length === 0 && (
            <Card className="border-border bg-card">
              <CardContent className="py-12 text-center">
                <CheckCircle2 className="size-16 mx-auto mb-4 text-emerald-500/50" />
                <h3 className="text-lg font-medium text-foreground mb-2">{"All Clear!"}</h3>
                <p className="text-muted-foreground mb-4">{"No upcoming schedules for today or tomorrow"}</p>
                {onNavigateToSchedule && (
                  <Button variant="outline" onClick={onNavigateToSchedule}>
                    View All Schedules
                    <ArrowRight className="size-4 ml-2" />
                  </Button>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
