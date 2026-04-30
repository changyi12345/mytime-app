'use client'

import { useState, useCallback, useEffect } from 'react'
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
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

export function Dashboard() {
  const [activeView, setActiveView] = useState('dashboard')
  const [currentDate, setCurrentDate] = useState(new Date())
  const [viewMode, setViewMode] = useState<ViewMode>('day')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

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
  const filteredTasks = tasks.filter(task => 
    task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    task.description.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const dayTasks = getTasksByDate(todayStr).filter(task =>
    task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    task.description.toLowerCase().includes(searchQuery.toLowerCase())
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
          <RemindersView
            tasks={filteredTasks}
            onNavigateToSchedule={() => setActiveView('schedules')}
          />
        )
      case 'analytics':
        return <AnalyticsView tasks={filteredTasks} />
      case 'settings':
        return <SettingsView />
      case 'dashboard':
      default:
        return (
          <div className="flex flex-col h-full overflow-hidden">
            {/* Top Section: Progress & Notes */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 p-4 md:p-6 pb-0 md:pb-0">
              <div className="lg:col-span-2">
                <ProgressCard
                  total={stats.total}
                  completed={stats.completed}
                  percentage={stats.percentage}
                  scheduledHours={scheduledHours}
                />
              </div>
              <div className="lg:col-span-1">
                <DailyNotes date={currentDate} />
              </div>
            </div>

            {/* Timeline */}
            <div className="flex-1 overflow-hidden px-4 md:px-6 py-4 md:py-6">
              <ScrollArea className="h-full rounded-lg border border-border bg-card">
                <div className="min-h-[960px]">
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
              </ScrollArea>
            </div>
          </div>
        )
    }
  }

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
        <div className="flex-1 mt-16 overflow-auto">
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
