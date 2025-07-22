import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import connectDB from '@/lib/mongodb';
import Project from '@/models/Project';
import { nanoid } from 'nanoid';

// GET - Fetch all projects for the authenticated user
export async function GET() {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    
    const projects = await Project.find({ userId }).sort({ createdAt: -1 });
    
    return NextResponse.json(projects);
  } catch (error) {
    console.error('Error fetching projects:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// POST - Create a new project
export async function POST(request) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { clientName, projectName, clientEmail } = body;

    if (!clientName || !projectName) {
      return NextResponse.json({ error: 'Client name and project name are required' }, { status: 400 });
    }

    await connectDB();

    // Generate unique client link
    const uniqueId = nanoid(12);
    const clientLink = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/client/${uniqueId}`;

    const project = new Project({
      clientName,
      projectName,
      clientEmail,
      clientLink,
      userId
    });

    await project.save();
    
    return NextResponse.json(project, { status: 201 });
  } catch (error) {
    console.error('Error creating project:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}