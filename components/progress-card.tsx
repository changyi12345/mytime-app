'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { CheckCircle2, Clock, CalendarDays } from 'lucide-react'

interface ProgressCardProps {
  total: number
  completed: number
  percentage: number
  scheduledHours?: number
}

export function ProgressCard({ total, completed, percentage, scheduledHours = 0 }: ProgressCardProps) {
  const hasSchedules = total > 0

  if (!hasSchedules) {
    return (
      <Card className="overflow-hidden bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
        <CardContent className="p-6">
          <div className="flex flex-col items-center justify-center text-center gap-3">
            <div className="size-12 rounded-full bg-primary/10 flex items-center justify-center">
              <CalendarDays className="size-6 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Start Adding Your Schedule</h3>
              <p className="text-sm text-muted-foreground mt-1">
                {"Click the '+' button to add your work hours, classes, and activities"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-4 md:p-6">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          {/* Stats */}
          <div className="flex items-center gap-6 flex-1">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-full bg-emerald-500/10 flex items-center justify-center">
                <CheckCircle2 className="size-5 text-emerald-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{completed}/{total}</p>
                <p className="text-xs text-muted-foreground">Completed</p>
              </div>
            </div>
            
            <div className="h-10 w-px bg-border hidden md:block" />
            
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Clock className="size-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{scheduledHours.toFixed(1)}h</p>
                <p className="text-xs text-muted-foreground">Scheduled</p>
              </div>
            </div>
          </div>

          {/* Progress */}
          <div className="flex-1 max-w-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">{"Today's Progress"}</span>
              <span className="text-sm font-semibold">{percentage}%</span>
            </div>
            <Progress value={percentage} className="h-2" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
