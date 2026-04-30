'use client'

import { format } from 'date-fns'
import { Button } from '@/components/ui/button'
import { ViewMode } from '@/lib/types'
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
              <Badge className="absolute -top-1 -right-1 flex size-5 items-center justify-center p-0 text-xs">
                2
              </Badge>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <div className="p-3 border-b border-border">
              <h3 className="font-semibold">Notifications</h3>
            </div>
            <DropdownMenuItem className="flex flex-col items-start gap-1 p-3">
              <span className="font-medium">Project Review starting soon</span>
              <span className="text-xs text-muted-foreground">In 15 minutes</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="flex flex-col items-start gap-1 p-3">
              <span className="font-medium">Client Call reminder</span>
              <span className="text-xs text-muted-foreground">At 3:30 PM</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Theme toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          <Sun className="size-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute size-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>

        {/* Quick add button (desktop) */}
        <Button onClick={onAddTask} className="gap-2 hidden md:flex">
          <Plus className="size-4" />
          Add Task
        </Button>
      </div>
    </header>
  )
}
