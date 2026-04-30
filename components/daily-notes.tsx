'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { FileText, Loader2, Save } from 'lucide-react'
import { format } from 'date-fns'
import { toast } from 'sonner'
import useSWR from 'swr'

interface DailyNotesProps {
  date: Date
}

const fetcher = (url: string) => fetch(url).then(res => res.json())

export function DailyNotes({ date }: DailyNotesProps) {
  const dateStr = format(date, 'yyyy-MM-dd')
  const { data, mutate, isLoading } = useSWR(`/api/notes/${dateStr}`, fetcher)
  const [content, setContent] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (data) {
      setContent(data.content || '')
    }
  }, [data])

  const handleSave = useCallback(async () => {
    setIsSaving(true)
    try {
      const response = await fetch(`/api/notes/${dateStr}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      })
      if (response.ok) {
        toast.success('Note saved')
        mutate({ ...data, content }, false)
      }
    } catch (error) {
      toast.error('Failed to save note')
    } finally {
      setIsSaving(false)
    }
  }, [content, dateStr, data, mutate])

  // Auto-save logic (debounced)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (data && content !== data.content) {
        handleSave()
      }
    }, 2000)
    return () => clearTimeout(timer)
  }, [content, data, handleSave])

  return (
    <Card className="h-full border-none bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-background shadow-md relative group">
      <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
        <FileText className="size-20 text-orange-500 -mr-6 -mt-6 -rotate-12" />
      </div>
      <CardHeader className="pb-3 flex flex-row items-center justify-between relative z-10">
        <CardTitle className="flex items-center gap-2 text-lg font-black tracking-tight text-foreground">
          <div className="size-8 rounded-lg bg-orange-500/10 flex items-center justify-center">
            <FileText className="size-4 text-orange-500" />
          </div>
          Daily Notes
        </CardTitle>
        <div className="flex items-center gap-2">
          {isSaving && <Loader2 className="size-4 animate-spin text-muted-foreground" />}
          <Button 
            variant="ghost" 
            size="icon-sm" 
            onClick={handleSave}
            className="hover:bg-orange-500/10 hover:text-orange-500 transition-colors"
            disabled={isSaving || (data && content === data.content)}
          >
            <Save className="size-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="relative z-10">
        <Textarea
          placeholder="ဒီနေ့အတွက် မှတ်သားစရာများကို ဤနေရာတွင် ရေးသားပါ..."
          className="min-h-[140px] md:min-h-[160px] resize-none bg-background/40 border-border/40 focus-visible:ring-orange-500/50 rounded-2xl p-4 text-sm font-medium leading-relaxed shadow-inner"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <div className="mt-3 flex items-center gap-2">
          <div className="size-1.5 rounded-full bg-orange-500/50 animate-pulse" />
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
            Auto-saving enabled
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

import { Button } from '@/components/ui/button'
