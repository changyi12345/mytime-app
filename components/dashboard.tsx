'use client'

import { useState, useCallback, useEffect, useMemo } from 'react'
import { format } from 'date-fns'
import { useTasks } from '@/lib/use-tasks'
import { Task, ViewMode } from '@/lib/types'
import { AppSidebar } from './app-sidebar'
import { TopBar } from './top-bar'
import { DayView } from './day-view'
import { WeekView } from './week-view'
import { TaskDialog } from './task-dialog'
import { ProgressCard } from './progress-card'
import { AnalyticsView } from './analytics-view'
import { SettingsView } from './settings-view'
import { ScheduleListView } from './schedule-list-view'
import { RemindersView } from './reminders-view'
import { FloatingAddButton } from './floating-add-button'
import { NotificationHandler } from './notification-handler'
import { DailyNotes } from './daily-notes'
import { NotesView } from './notes-view'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { Clock } from 'lucide-react'

export function Dashboard() {
  const [mounted, setMounted] = useState(false)
  const [activeView, setActiveView] = useState('dashboard')
  const [currentDate, setCurrentDate] = useState(new Date())
  const [viewMode, setViewMode] = useState<ViewMode>('day')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  // Fix hydration issues
  useEffect(() => {
    setMounted(true)
  }, [])

  const {
    tasks,
    addTask,
    updateTask,
    deleteTask,
    toggleComplete,
    reorderTasks,
    getTodayStats,
    getTasksByDate,
    getScheduledHours,
    isLoading,
  } = useTasks()

  const todayStr = format(currentDate, 'yyyy-MM-dd')
  const stats = getTodayStats(todayStr)
  const scheduledHours = getScheduledHours(todayStr)

  const greeting = useMemo(() => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good Morning'
    if (hour < 17) return 'Good Afternoon'
    return 'Good Evening'
  }, [])

  const filteredTasks = tasks.filter(task => 
    (task.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (task.description || '').toLowerCase().includes(searchQuery.toLowerCase())
  )

  const dayTasks = getTasksByDate(todayStr).filter(task =>
    (task.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (task.description || '').toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleAddTask = useCallback(() => {
    setEditingTask(null)
    setDialogOpen(true)
  }, [])

  const handleEditTask = useCallback((task: Task) => {
    setEditingTask(task)
    setDialogOpen(true)
  }, [])

  const handleSaveTask = useCallback(
    async (taskData: Omit<Task, 'id'>) => {
      await addTask(taskData)
      toast.success('Task အသစ် ထည့်သွင်းပြီးပါပြီ')
    },
    [addTask]
  )

  const handleUpdateTask = useCallback(
    async (id: string, updates: Partial<Task>) => {
      await updateTask(id, updates)
      toast.success('Task ကို ပြင်ဆင်ပြီးပါပြီ')
    },
    [updateTask]
  )

  const handleDeleteTask = useCallback(
    async (id: string) => {
      await deleteTask(id)
      toast.success('Task ကို ဖျက်လိုက်ပါပြီ')
    },
    [deleteTask]
  )

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input or textarea
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return
      }

      switch (e.key.toLowerCase()) {
        case 'n':
          e.preventDefault()
          handleAddTask()
          break
        case 'd':
          setActiveView('dashboard')
          break
        case 's':
          setActiveView('schedules')
          break
        case 'a':
          setActiveView('analytics')
          break
        case 'r':
          setActiveView('reminders')
          break
        case ',':
          setActiveView('settings')
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleAddTask])

  const handleReorderTasks = useCallback(
    async (activeId: string, overId: string, newStart: string, newEnd: string) => {
      await reorderTasks(activeId, overId, newStart, newEnd)
    },
    [reorderTasks]
  )

  const renderMainContent = () => {
    switch (activeView) {
      case 'schedules':
        return (
          <ScheduleListView
            tasks={filteredTasks}
            onEditTask={handleEditTask}
            onDeleteTask={handleDeleteTask}
          />
        )
      case 'reminders':
        return (
          <ScrollArea className="h-full">
            <RemindersView
              tasks={filteredTasks}
              onNavigateToSchedule={() => setActiveView('schedules')}
            />
          </ScrollArea>
        )
      case 'analytics':
        return (
          <ScrollArea className="h-full">
            <AnalyticsView tasks={filteredTasks} />
          </ScrollArea>
        )
      case 'notes':
        return (
          <ScrollArea className="h-full">
            <NotesView />
          </ScrollArea>
        )
      case 'settings':
        return (
          <ScrollArea className="h-full">
            <SettingsView />
          </ScrollArea>
        )
      case 'dashboard':
      default:
        return (
          <div className="flex flex-col min-h-full bg-background/50">
            {/* Greeting & Header Section */}
            <div className="px-4 md:px-6 pt-16 md:pt-8 pb-4">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-1">
                  <h1 className="text-2xl md:text-3xl font-black tracking-tight text-foreground">{greeting}, User!</h1>
                  <p className="text-xs md:text-sm text-muted-foreground font-medium">
                    {"It's "} {format(currentDate, 'EEEE, MMMM do')}
                  </p>
                </div>
                <div className="flex items-center self-start md:self-auto gap-2 text-[10px] md:text-sm font-bold text-primary bg-primary/10 px-3 md:px-4 py-1.5 md:py-2 rounded-full shadow-sm border border-primary/20">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                  </span>
                  {stats.completed === stats.total && stats.total > 0 ? 'All tasks done!' : `${stats.total - stats.completed} tasks remaining`}
                </div>
              </div>
            </div>

            {/* Top Section: Progress & Notes */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 md:gap-6 p-4 md:p-6 pb-2">
              <div className="xl:col-span-8">
                <ProgressCard
                  total={stats.total}
                  completed={stats.completed}
                  percentage={stats.percentage}
                  scheduledHours={scheduledHours}
                />
              </div>
              <div className="xl:col-span-4">
                <DailyNotes date={currentDate} />
              </div>
            </div>

            {/* Timeline Section */}
            <div className="p-4 md:p-6 pb-24">
              <div className="rounded-3xl border border-border/50 bg-card/50 backdrop-blur-sm shadow-xl overflow-hidden flex flex-col">
                <div className="px-4 md:px-6 py-4 border-b border-border/50 bg-muted/20 flex items-center justify-between">
                  <h3 className="font-bold text-foreground flex items-center gap-2">
                    <Clock className="size-4 text-primary" />
                    {"Timeline"}
                  </h3>
                  <div className="flex items-center gap-2">
                    <div className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Real-time</span>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  {viewMode === 'day' ? (
                    <DayView
                      date={currentDate}
                      tasks={dayTasks}
                      onToggleComplete={(id) => toggleComplete(id, todayStr)}
                      onEditTask={handleEditTask}
                      onDeleteTask={handleDeleteTask}
                      onReorderTasks={handleReorderTasks}
                    />
                  ) : (
                    <WeekView
                      date={currentDate}
                      tasks={filteredTasks}
                      onToggleComplete={(id, date) => toggleComplete(id, date)}
                      onEditTask={handleEditTask}
                      onDeleteTask={handleDeleteTask}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        )
    }
  }

  if (!mounted) return (
    <div className="flex items-center justify-center h-screen bg-background">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>
  )

  return (
    <div className="flex h-screen bg-background">
      <NotificationHandler />
      {/* Sidebar */}
      <AppSidebar
        activeView={activeView}
        onViewChange={setActiveView}
        collapsed={sidebarCollapsed}
        onCollapsedChange={setSidebarCollapsed}
      />

      {/* Main content area */}
      <main
        className={cn(
          'flex-1 flex flex-col transition-all duration-300',
          'ml-0 md:ml-64',
          sidebarCollapsed && 'md:ml-16'
        )}
      >
        {/* Top bar */}
        <TopBar
          currentDate={currentDate}
          viewMode={viewMode}
          onDateChange={setCurrentDate}
          onViewModeChange={setViewMode}
          onAddTask={handleAddTask}
          onSearch={setSearchQuery}
          sidebarCollapsed={sidebarCollapsed}
        />

        {/* Main content */}
        <div className="flex-1 mt-16 overflow-y-auto custom-scrollbar">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            renderMainContent()
          )}
        </div>
      </main>

      {/* Floating add button (mobile) */}
      <FloatingAddButton onClick={handleAddTask} />

      {/* Task dialog */}
      <TaskDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        task={editingTask}
        currentDate={currentDate}
        onSave={handleSaveTask}
        onUpdate={handleUpdateTask}
      />
    </div>
  )
}
