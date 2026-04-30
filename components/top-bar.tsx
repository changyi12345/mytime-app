'use client'

import { format, differenceInMinutes, parse, isAfter, isBefore, addMinutes } from 'date-fns'
import { useState, useEffect, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { ViewMode, Task } from '@/lib/types'
import { Plus, ChevronLeft, ChevronRight, Sun, Moon, Calendar as CalendarIcon, Bell, Search } from 'lucide-react'
import { useTheme } from 'next-themes'
import { Input } from '@/components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { useTasks } from '@/lib/use-tasks'

interface TopBarProps {
  currentDate: Date
  viewMode: ViewMode
  onDateChange: (date: Date) => void
  onViewModeChange: (mode: ViewMode) => void
  onAddTask: () => void
  onSearch?: (query: string) => void
  sidebarCollapsed?: boolean
}

export function TopBar({
  currentDate,
  viewMode,
  onDateChange,
  onViewModeChange,
  onAddTask,
  onSearch,
  sidebarCollapsed,
}: TopBarProps) {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const { getTasksByDate } = useTasks()
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    setMounted(true)
    const timer = setInterval(() => setNow(new Date()), 60000) // Update every minute
    return () => clearInterval(timer)
  }, [])

  const notifications = useMemo(() => {
    if (!mounted) return []

    const todayStr = format(now, 'yyyy-MM-dd')
    const todayTasks = getTasksByDate(todayStr)
    
    return todayTasks
      .filter(task => {
        if (task.completed) return false

        const [hours, minutes] = task.startTime.split(':').map(Number)
        const taskStartTime = new Date(now)
        taskStartTime.setHours(hours, minutes, 0, 0)

        const [endHours, endMinutes] = task.endTime.split(':').map(Number)
        const taskEndTime = new Date(now)
        taskEndTime.setHours(endHours, endMinutes, 0, 0)

        // Show if:
        // 1. Starting in the next 60 minutes
        // 2. Currently running (started but not finished)
        // 3. Overdue (should have started already)
        
        const minsUntilStart = differenceInMinutes(taskStartTime, now)
        
        // Starting soon (within 60 mins)
        if (minsUntilStart > 0 && minsUntilStart <= 60) return true
        
        // Currently running
        if (isBefore(taskStartTime, now) && isAfter(taskEndTime, now)) return true

        // Overdue (started more than 1 min ago but not finished)
        if (isBefore(taskStartTime, now) && !task.completed) return true

        return false
      })
      .map(task => {
        const [hours, minutes] = task.startTime.split(':').map(Number)
        const taskStartTime = new Date(now)
        taskStartTime.setHours(hours, minutes, 0, 0)
        
        const minsUntilStart = differenceInMinutes(taskStartTime, now)
        
        let status = ''
        if (minsUntilStart > 0) {
          status = `In ${minsUntilStart} minutes`
        } else if (isAfter(now, taskStartTime)) {
          const minsLate = Math.abs(minsUntilStart)
          status = minsLate < 60 ? `Started ${minsLate}m ago` : 'Running / Overdue'
        }

        return {
          id: task.id,
          title: task.title,
          status,
          time: task.startTime,
          priority: task.priority
        }
      })
      .slice(0, 5) // Limit to 5 notifications
  }, [getTasksByDate, now, mounted])

  const navigateDate = (direction: 'prev' | 'next') => {
    const days = viewMode === 'week' ? 7 : 1
    const newDate = new Date(currentDate)
    newDate.setDate(newDate.getDate() + (direction === 'next' ? days : -days))
    onDateChange(newDate)
  }

  const goToToday = () => {
    onDateChange(new Date())
  }

  return (
    <header
      className={cn(
        'fixed top-0 right-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/95 px-4 md:px-6 backdrop-blur supports-[backdrop-filter]:bg-background/60 transition-all duration-300',
        'left-0 md:left-64',
        sidebarCollapsed && 'md:left-16'
      )}
    >
      {/* Left section: Date navigation */}
      <div className="flex items-center gap-2 md:gap-4 ml-12 md:ml-0">
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon-sm" onClick={() => navigateDate('prev')}>
            <ChevronLeft className="size-4" />
          </Button>
          <Button variant="outline" size="icon-sm" onClick={() => navigateDate('next')}>
            <ChevronRight className="size-4" />
          </Button>
        </div>

        <div className="flex items-center gap-2 md:gap-3">
          <CalendarIcon className="size-4 md:size-5 text-muted-foreground hidden sm:block" />
          <div>
            <h1 className="text-sm md:text-lg font-semibold text-foreground truncate max-w-[150px] sm:max-w-none">
              {viewMode === 'day'
                ? format(currentDate, 'MMM d, yyyy')
                : `Week of ${format(currentDate, 'MMM d')}`}
            </h1>
          </div>
        </div>

        <Button variant="ghost" size="sm" onClick={goToToday} className="text-primary hidden sm:flex">
          Today
        </Button>
      </div>

      {/* Right section: Actions */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* Search Bar */}
        <div className="hidden lg:flex relative items-center max-w-xs">
          <Search className="absolute left-3 size-4 text-muted-foreground" />
          <Input
            placeholder="Search tasks..."
            className="pl-9 h-9 w-[200px] xl:w-[300px]"
            onChange={(e) => onSearch?.(e.target.value)}
          />
        </div>

        {/* View mode toggle */}
        <div className="hidden sm:flex items-center rounded-lg border border-border bg-muted p-1">
          <Button
            variant={viewMode === 'day' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => onViewModeChange('day')}
            className="px-3"
          >
            Day
          </Button>
          <Button
            variant={viewMode === 'week' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => onViewModeChange('week')}
            className="px-3"
          >
            Week
          </Button>
        </div>

        {/* Mobile view mode dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild className="sm:hidden">
            <Button variant="outline" size="sm">
              {viewMode === 'day' ? 'Day' : 'Week'}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onViewModeChange('day')}>
              Day View
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onViewModeChange('week')}>
              Week View
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="size-5" />
              {notifications.length > 0 && (
                <Badge className="absolute -top-1 -right-1 flex size-5 items-center justify-center p-0 text-[10px] bg-red-500 hover:bg-red-600">
                  {notifications.length}
                </Badge>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <div className="p-3 border-b border-border flex justify-between items-center">
              <h3 className="font-semibold">Notifications</h3>
              {notifications.length > 0 && (
                <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                  {notifications.length} New
                </span>
              )}
            </div>
            {notifications.length > 0 ? (
              notifications.map((noti) => (
                <DropdownMenuItem key={noti.id} className="flex flex-col items-start gap-1 p-3 cursor-default focus:bg-accent">
                  <div className="flex items-center gap-2 w-full">
                    <div className={cn(
                      "size-2 rounded-full",
                      noti.priority === 'high' ? "bg-red-500" : 
                      noti.priority === 'medium' ? "bg-amber-500" : "bg-emerald-500"
                    )} />
                    <span className="font-medium line-clamp-1 flex-1">{noti.title}</span>
                    <span className="text-[10px] text-muted-foreground whitespace-nowrap">{noti.time}</span>
                  </div>
                  <span className="text-xs text-muted-foreground pl-4">{noti.status}</span>
                </DropdownMenuItem>
              ))
            ) : (
              <div className="p-8 text-center text-muted-foreground">
                <Bell className="size-8 mx-auto mb-2 opacity-20" />
                <p className="text-sm">No new notifications</p>
              </div>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Theme toggle */}
        {mounted && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            <Sun className="size-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute size-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>
        )}

        {/* Quick add button (desktop) */}
        <Button onClick={onAddTask} className="gap-2 hidden md:flex">
          <Plus className="size-4" />
          Add Task
        </Button>
      </div>
    </header>
  )
}
