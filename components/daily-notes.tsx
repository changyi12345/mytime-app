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
    <Card className="h-full border-border bg-card">
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-lg">
          <FileText className="size-5 text-primary" />
          Daily Notes
        </CardTitle>
        <div className="flex items-center gap-2">
          {isSaving && <Loader2 className="size-4 animate-spin text-muted-foreground" />}
          <Button 
            variant="ghost" 
            size="icon-sm" 
            onClick={handleSave}
            disabled={isSaving || (data && content === data.content)}
          >
            <Save className="size-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Textarea
          placeholder="ဒီနေ့အတွက် မှတ်သားစရာများကို ဤနေရာတွင် ရေးသားပါ..."
          className="min-h-[150px] md:min-h-[200px] resize-none bg-background/50 focus-visible:ring-primary"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <p className="mt-2 text-[10px] text-muted-foreground italic">
          * စာရေးပြီး ၂ စက္ကန့်အကြာတွင် အလိုအလျောက် သိမ်းဆည်းပေးပါမည်။
        </p>
      </CardContent>
    </Card>
  )
}

import { Button } from '@/components/ui/button'
