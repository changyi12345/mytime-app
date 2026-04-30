'use client'

import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import { cn } from '@/lib/utils'

interface FloatingAddButtonProps {
  onClick: () => void
  className?: string
}

export function FloatingAddButton({ onClick, className }: FloatingAddButtonProps) {
  return (
    <Button
      onClick={onClick}
      size="icon"
      className={cn(
        'fixed bottom-6 right-6 z-50 size-14 rounded-full shadow-lg transition-all hover:scale-105 hover:shadow-xl md:hidden',
        className
      )}
    >
      <Plus className="size-6" />
      <span className="sr-only">Add new task</span>
    </Button>
  )
}
