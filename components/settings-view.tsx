'use client'

import { useTheme } from 'next-themes'
import { useSettings } from '@/lib/use-settings'
import { useTasks } from '@/lib/use-tasks'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Bell, Moon, Sun, Clock, Calendar, User, Download, Upload, Trash2, AlertCircle, Keyboard } from 'lucide-react'

export function SettingsView() {
  const { theme, setTheme } = useTheme()
  const { settings, updateSettings } = useSettings()
  const { tasks, mutate } = useTasks()

  const handleExportData = () => {
    const data = {
      tasks,
      settings,
      exportDate: new Date().toISOString(),
      version: '1.0'
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `mytimeshift-backup-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast.success('Data exported successfully')
  }

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = async (event) => {
      try {
        const data = JSON.parse(event.target?.result as string)
        if (data.tasks) {
          localStorage.setItem('mytimeshift-tasks', JSON.stringify(data.tasks))
          await mutate(data.tasks, false)
        }
        if (data.settings) {
          localStorage.setItem('mytimeshift-settings', JSON.stringify(data.settings))
          updateSettings(data.settings)
        }
        toast.success('Data imported successfully')
      } catch (err) {
        toast.error('Failed to import data. Invalid file format.')
      }
    }
    reader.readAsText(file)
  }

  const handleClearData = async () => {
    if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
      localStorage.removeItem('mytimeshift-tasks')
      await mutate([], false)
      toast.success('All data cleared')
    }
  }

  return (
    <div className="space-y-6 p-6 max-w-2xl">
      <div>
        <h2 className="text-2xl font-bold">Settings</h2>
        <p className="text-muted-foreground">Customize your MyTimeShift experience</p>
      </div>

      {/* Appearance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sun className="size-5" />
            Appearance
          </CardTitle>
          <CardDescription>Customize how MyTimeShift looks</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Theme</Label>
              <p className="text-sm text-muted-foreground">
                Select your preferred color scheme
              </p>
            </div>
            <Select value={theme} onValueChange={setTheme}>
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="light">
                  <div className="flex items-center gap-2">
                    <Sun className="size-4" />
                    Light
                  </div>
                </SelectItem>
                <SelectItem value="dark">
                  <div className="flex items-center gap-2">
                    <Moon className="size-4" />
                    Dark
                  </div>
                </SelectItem>
                <SelectItem value="system">System</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="size-5" />
            Notifications
          </CardTitle>
          <CardDescription>Configure notification preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Task Reminders</Label>
              <p className="text-sm text-muted-foreground">
                Get notified before tasks start
              </p>
            </div>
            <Switch 
              checked={settings.taskReminders} 
              onCheckedChange={(checked) => updateSettings({ taskReminders: checked })}
            />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Daily Summary</Label>
              <p className="text-sm text-muted-foreground">
                Receive a daily overview of your tasks
              </p>
            </div>
            <Switch 
              checked={settings.dailySummary} 
              onCheckedChange={(checked) => updateSettings({ dailySummary: checked })}
            />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Sound Effects</Label>
              <p className="text-sm text-muted-foreground">
                Play sounds for notifications
              </p>
            </div>
            <Switch 
              checked={settings.soundEffects} 
              onCheckedChange={(checked) => updateSettings({ soundEffects: checked })}
            />
          </div>
        </CardContent>
      </Card>

      {/* Calendar */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="size-5" />
            Calendar
          </CardTitle>
          <CardDescription>Configure calendar settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Week Starts On</Label>
              <p className="text-sm text-muted-foreground">
                Set the first day of the week
              </p>
            </div>
            <Select defaultValue="monday">
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sunday">Sunday</SelectItem>
                <SelectItem value="monday">Monday</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Time Format</Label>
              <p className="text-sm text-muted-foreground">
                Choose 12-hour or 24-hour format
              </p>
            </div>
            <Select defaultValue="12h">
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="12h">12-hour</SelectItem>
                <SelectItem value="24h">24-hour</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Default View</Label>
              <p className="text-sm text-muted-foreground">
                Set the default calendar view
              </p>
            </div>
            <Select defaultValue="day">
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="day">Day View</SelectItem>
                <SelectItem value="week">Week View</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Keyboard Shortcuts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Keyboard className="size-5" />
            Keyboard Shortcuts
          </CardTitle>
          <CardDescription>Speed up your workflow with keys</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex justify-between items-center p-2 rounded border bg-muted/30">
              <span className="text-sm">New Task</span>
              <kbd className="px-2 py-1 rounded bg-muted border text-xs font-mono">N</kbd>
            </div>
            <div className="flex justify-between items-center p-2 rounded border bg-muted/30">
              <span className="text-sm">Dashboard</span>
              <kbd className="px-2 py-1 rounded bg-muted border text-xs font-mono">D</kbd>
            </div>
            <div className="flex justify-between items-center p-2 rounded border bg-muted/30">
              <span className="text-sm">Schedules</span>
              <kbd className="px-2 py-1 rounded bg-muted border text-xs font-mono">S</kbd>
            </div>
            <div className="flex justify-between items-center p-2 rounded border bg-muted/30">
              <span className="text-sm">Analytics</span>
              <kbd className="px-2 py-1 rounded bg-muted border text-xs font-mono">A</kbd>
            </div>
            <div className="flex justify-between items-center p-2 rounded border bg-muted/30">
              <span className="text-sm">Reminders</span>
              <kbd className="px-2 py-1 rounded bg-muted border text-xs font-mono">R</kbd>
            </div>
            <div className="flex justify-between items-center p-2 rounded border bg-muted/30">
              <span className="text-sm">Settings</span>
              <kbd className="px-2 py-1 rounded bg-muted border text-xs font-mono">,</kbd>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Data Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="size-5" />
            Data Management
          </CardTitle>
          <CardDescription>Backup and restore your personal data</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Export Data</Label>
              <p className="text-sm text-muted-foreground">
                Download a backup of all your tasks and settings
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={handleExportData} className="gap-2">
              <Download className="size-4" />
              Export JSON
            </Button>
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Import Data</Label>
              <p className="text-sm text-muted-foreground">
                Restore data from a previously exported file
              </p>
            </div>
            <div className="relative">
              <input
                type="file"
                accept=".json"
                onChange={handleImportData}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <Button variant="outline" size="sm" className="gap-2 pointer-events-none">
                <Upload className="size-4" />
                Import JSON
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-destructive/20 bg-destructive/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <AlertCircle className="size-5" />
            Danger Zone
          </CardTitle>
          <CardDescription>Irreversible actions for your data</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-destructive">Clear All Data</Label>
              <p className="text-sm text-muted-foreground">
                Permanently delete all tasks and reset settings
              </p>
            </div>
            <Button variant="destructive" size="sm" onClick={handleClearData} className="gap-2">
              <Trash2 className="size-4" />
              Clear Data
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
