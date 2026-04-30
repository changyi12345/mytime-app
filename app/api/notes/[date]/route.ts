import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import DailyNote from '@/lib/models/DailyNote';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ date: string }> }
) {
  try {
    const { date } = await params;
    await dbConnect();
    const note = await DailyNote.findOne({ date });
    return NextResponse.json(note || { date, content: '' });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch note' }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ date: string }> }
) {
  try {
    const { date } = await params;
    await dbConnect();
    const { content } = await request.json();
    
    const note = await DailyNote.findOneAndUpdate(
      { date },
      { content },
      { upsert: true, new: true }
    );
    
    return NextResponse.json(note);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to save note' }, { status: 500 });
  }
}
