'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import {
  LayoutDashboard,
  CalendarDays,
  Bell,
  BarChart3,
  Settings,
  Clock,
  ChevronLeft,
  ChevronRight,
  Menu,
  FileText,
} from 'lucide-react'

interface AppSidebarProps {
  activeView: string
  onViewChange: (view: string) => void
  collapsed: boolean
  onCollapsedChange: (collapsed: boolean) => void
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'schedules', label: 'My Schedules', icon: CalendarDays },
  { id: 'reminders', label: 'Reminders', icon: Bell },
  { id: 'notes', label: 'Daily Notes', icon: FileText },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
]

function SidebarContent({
  activeView,
  onViewChange,
  collapsed,
  onCollapsedChange,
  isMobile = false,
}: AppSidebarProps & { isMobile?: boolean }) {
  return (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 border-b border-sidebar-border px-4">
        <div className="flex size-9 items-center justify-center rounded-lg bg-primary">
          <Clock className="size-5 text-primary-foreground" />
        </div>
        {(!collapsed || isMobile) && (
          <span className="text-lg font-semibold text-sidebar-foreground">
            MyTimeShift
          </span>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-3">
        {navItems.map(item => (
          <Button
            key={item.id}
            variant={activeView === item.id ? 'secondary' : 'ghost'}
            className={cn(
              'w-full justify-start gap-3 transition-all',
              (collapsed && !isMobile) ? 'px-3' : 'px-4',
              activeView === item.id && 'bg-sidebar-accent text-sidebar-accent-foreground'
            )}
            onClick={() => onViewChange(item.id)}
          >
            <item.icon className="size-5 shrink-0" />
            {(!collapsed || isMobile) && <span>{item.label}</span>}
          </Button>
        ))}
      </nav>

      {/* Collapse toggle (desktop only) */}
      {!isMobile && (
        <div className="border-t border-sidebar-border p-3">
          <Button
            variant="ghost"
            size="icon"
            className="w-full"
            onClick={() => onCollapsedChange(!collapsed)}
          >
            {collapsed ? (
              <ChevronRight className="size-5" />
            ) : (
              <ChevronLeft className="size-5" />
            )}
          </Button>
        </div>
      )}
    </div>
  )
}

export function AppSidebar({ activeView, onViewChange, collapsed, onCollapsedChange }: AppSidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleViewChange = (view: string) => {
    onViewChange(view)
    setMobileOpen(false)
  }

  return (
    <>
      {/* Mobile menu button */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="fixed left-4 top-4 z-50 md:hidden"
          >
            <Menu className="size-5" />
            <span className="sr-only">Open menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-64 p-0 bg-sidebar">
          <SheetHeader className="sr-only">
            <SheetTitle>Navigation Menu</SheetTitle>
          </SheetHeader>
          <SidebarContent
            activeView={activeView}
            onViewChange={handleViewChange}
            collapsed={false}
            onCollapsedChange={onCollapsedChange}
            isMobile
          />
        </SheetContent>
      </Sheet>

      {/* Desktop sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-0 z-40 hidden h-screen flex-col border-r border-sidebar-border bg-sidebar transition-all duration-300 ease-in-out md:flex',
          collapsed ? 'w-16' : 'w-64'
        )}
      >
        <SidebarContent
          activeView={activeView}
          onViewChange={onViewChange}
          collapsed={collapsed}
          onCollapsedChange={onCollapsedChange}
        />
      </aside>
    </>
  )
}
