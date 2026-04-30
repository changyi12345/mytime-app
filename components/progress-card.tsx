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
      <Card className="overflow-hidden bg-gradient-to-br from-primary/5 via-background to-primary/10 border-primary/20 shadow-sm">
        <CardContent className="p-8">
          <div className="flex flex-col items-center justify-center text-center gap-4">
            <div className="size-16 rounded-2xl bg-primary/10 flex items-center justify-center shadow-inner">
              <CalendarDays className="size-8 text-primary animate-pulse" />
            </div>
            <div className="space-y-1">
              <h3 className="text-xl font-bold text-foreground">Plan Your Day</h3>
              <p className="text-sm text-muted-foreground max-w-[250px]">
                {"Add your first task to see your progress and stay productive today."}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="overflow-hidden border-none bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-background shadow-md relative group">
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
        <CheckCircle2 className="size-24 text-primary -mr-8 -mt-8 rotate-12" />
      </div>
      <CardContent className="p-6 md:p-8 relative z-10">
        <div className="flex flex-col lg:flex-row lg:items-center gap-8">
          {/* Progress Circle (Visual) */}
          <div className="relative size-32 shrink-0 self-center lg:self-start">
            <svg className="size-full -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                className="text-muted/20"
              />
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                strokeDasharray="282.7"
                strokeDashoffset={282.7 - (282.7 * percentage) / 100}
                strokeLinecap="round"
                className="text-primary transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-black text-foreground">{percentage}%</span>
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Done</span>
            </div>
          </div>

          <div className="flex-1 space-y-6">
            <div className="space-y-1">
              <h2 className="text-2xl font-black tracking-tight text-foreground">{"Today's Overview"}</h2>
              <p className="text-sm text-muted-foreground">{"You're doing great! Keep up the momentum."}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-background/50 border border-border/50 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center gap-3 mb-1">
                  <div className="size-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                    <CheckCircle2 className="size-4 text-emerald-500" />
                  </div>
                  <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Tasks</span>
                </div>
                <p className="text-2xl font-black">{completed} <span className="text-sm font-medium text-muted-foreground">/ {total}</span></p>
              </div>

              <div className="p-4 rounded-2xl bg-background/50 border border-border/50 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center gap-3 mb-1">
                  <div className="size-8 rounded-lg bg-indigo-500/10 flex items-center justify-center">
                    <Clock className="size-4 text-indigo-500" />
                  </div>
                  <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Time</span>
                </div>
                <p className="text-2xl font-black">{scheduledHours.toFixed(1)} <span className="text-sm font-medium text-muted-foreground">hrs</span></p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
