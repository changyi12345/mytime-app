import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Task from '@/lib/models/Task';

export async function GET() {
  try {
    console.log('Fetching tasks from MongoDB...');
    await dbConnect();
    const tasks = await Task.find({}).sort({ startTime: 1 });
    console.log(`Successfully fetched ${tasks.length} tasks`);
    return NextResponse.json(tasks);
  } catch (error) {
    console.error('MongoDB Fetch Error:', error);
    return NextResponse.json({ error: 'Failed to fetch tasks' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();
    const data = await request.json();
    const task = await Task.create(data);
    return NextResponse.json(task, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create task' }, { status: 500 });
  }
}
