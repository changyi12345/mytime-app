'use client'

import { useMemo } from 'react'
import { format, subDays } from 'date-fns'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import { Task, CATEGORY_LABELS } from '@/lib/types'
import { TrendingUp, Calendar, CheckCircle2, Clock } from 'lucide-react'

interface AnalyticsViewProps {
  tasks: Task[]
}

const COLORS = ['#6366f1', '#22c55e', '#f97316', '#a855f7', '#ec4899', '#06b6d4']

export function AnalyticsView({ tasks }: AnalyticsViewProps) {
  const weekData = useMemo(() => {
    const data = []
    for (let i = 6; i >= 0; i--) {
      const date = subDays(new Date(), i)
      const dateStr = format(date, 'yyyy-MM-dd')
      const dayTasks = tasks.filter(t => t.date === dateStr)
      data.push({
        name: format(date, 'EEE'),
        total: dayTasks.length,
        completed: dayTasks.filter(t => t.completed).length,
      })
    }
    return data
  }, [tasks])

  const categoryData = useMemo(() => {
    const counts: Record<string, number> = {}
    tasks.forEach(task => {
      counts[task.category] = (counts[task.category] || 0) + 1
    })
    return Object.entries(counts).map(([name, value]) => ({
      name: CATEGORY_LABELS[name as keyof typeof CATEGORY_LABELS] || name,
      value,
    }))
  }, [tasks])

  const categoryTimeData = useMemo(() => {
    const hours: Record<string, number> = {}
    tasks.forEach(task => {
      if (!task.startTime || !task.endTime) return
      const start = task.startTime.split(':').map(Number)
      const end = task.endTime.split(':').map(Number)
      if (start.length !== 2 || end.length !== 2) return
      const duration = (end[0] * 60 + end[1] - start[0] * 60 - start[1]) / 60
      hours[task.category] = (hours[task.category] || 0) + duration
    })
    return Object.entries(hours).map(([name, value]) => ({
      name: CATEGORY_LABELS[name as keyof typeof CATEGORY_LABELS] || name,
      value: Math.round(value * 10) / 10,
    }))
  }, [tasks])

  const stats = useMemo(() => {
    const completedTasks = tasks.filter(t => t.completed)
    const totalHours = tasks.reduce((acc, task) => {
      if (!task.startTime || !task.endTime) return acc
      const start = task.startTime.split(':').map(Number)
      const end = task.endTime.split(':').map(Number)
      if (start.length !== 2 || end.length !== 2) return acc
      const hours = (end[0] * 60 + end[1] - start[0] * 60 - start[1]) / 60
      return acc + hours
    }, 0)
    
    return {
      totalTasks: tasks.length,
      completedTasks: completedTasks.length,
      completionRate: tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0,
      totalHours: Math.round(totalHours * 10) / 10,
    }
  }, [tasks])

  return (
    <div className="space-y-6 p-6">
      <div>
        <h2 className="text-2xl font-bold">Analytics</h2>
        <p className="text-muted-foreground">Track your productivity and time management</p>
      </div>

      {/* Stats cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
            <Calendar className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalTasks}</div>
            <p className="text-xs text-muted-foreground">All time tasks created</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle2 className="size-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.completedTasks}</div>
            <p className="text-xs text-muted-foreground">Tasks marked as done</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <TrendingUp className="size-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.completionRate}%</div>
            <p className="text-xs text-muted-foreground">Overall completion rate</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Hours</CardTitle>
            <Clock className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalHours}h</div>
            <p className="text-xs text-muted-foreground">Time allocated to tasks</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Weekly bar chart */}
        <Card>
          <CardHeader>
            <CardTitle>Weekly Overview</CardTitle>
            <CardDescription>Tasks completed vs total per day</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weekData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="name" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="total" fill="hsl(var(--muted))" name="Total" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="completed" fill="hsl(var(--primary))" name="Completed" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Category pie chart */}
        <Card>
          <CardHeader>
            <CardTitle>Tasks by Category</CardTitle>
            <CardDescription>Distribution of tasks across categories</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {categoryData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Time distribution chart */}
      <Card>
        <CardHeader>
          <CardTitle>Time Distribution by Category</CardTitle>
          <CardDescription>Hours allocated to each category</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryTimeData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" horizontal={false} />
                <XAxis type="number" className="text-xs" unit="h" />
                <YAxis dataKey="name" type="category" className="text-xs" width={100} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                  formatter={(value: number) => [`${value}h`, 'Time']}
                />
                <Bar dataKey="value" fill="hsl(var(--primary))" name="Hours" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
