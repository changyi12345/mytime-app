import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ date: string }> }
) {
  const { date } = await params;
  try {
    const { data, error } = await supabase
      .from('daily_notes')
      .select('*')
      .eq('date', date)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error; // PGRST116 is "no rows found"
    return NextResponse.json(data || { date, content: '' });
  } catch (error: any) {
    console.error(`Supabase Note Fetch Error (${date}):`, error);
    return NextResponse.json(
      { error: 'Failed to fetch note', details: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ date: string }> }
) {
  const { date } = await params;
  try {
    const { content } = await request.json();
    
    const { data, error } = await supabase
      .from('daily_notes')
      .upsert({ date, content })
      .select()
      .single();
    
    if (error) throw error;
    return NextResponse.json(data);
  } catch (error: any) {
    console.error(`Supabase Note Save Error (${date}):`, error);
    return NextResponse.json(
      { error: 'Failed to save note', details: error.message },
      { status: 500 }
    );
  }
}
