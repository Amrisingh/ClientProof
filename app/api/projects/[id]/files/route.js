import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import connectDB from '@/lib/mongodb';
import SharedFile from '@/models/SharedFile';
import Project from '@/models/Project';
import supabase from '@/lib/supabase';

export const runtime = 'nodejs'; // for file uploads

// GET - List all files/links for a project (with sort)
export async function GET(request, { params }) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { id: projectId } = params;
    await connectDB();
    const project = await Project.findOne({ _id: projectId, userId });
    if (!project) return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    const { searchParams } = new URL(request.url);
    const sort = searchParams.get('sort') === 'oldest' ? 1 : -1;
    const files = await SharedFile.find({ projectId, userId }).sort({ createdAt: sort });
    return NextResponse.json(files);
  } catch (error) {
    console.error('Error fetching files:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// POST - Upload file or add link
export async function POST(request, { params }) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { id: projectId } = params;
    await connectDB();
    const project = await Project.findOne({ _id: projectId, userId });
    if (!project) return NextResponse.json({ error: 'Project not found' }, { status: 404 });

    const contentType = request.headers.get('content-type') || '';
    let data;
    if (contentType.includes('application/json')) {
      // Link upload
      data = await request.json();
      const { url, description } = data;
      if (!url) return NextResponse.json({ error: 'URL is required' }, { status: 400 });
      const sharedFile = new SharedFile({
        projectId,
        userId,
        type: 'link',
        url,
        description: description || '',
      });
      await sharedFile.save();
      return NextResponse.json(sharedFile, { status: 201 });
    } else if (contentType.includes('multipart/form-data')) {
      // File upload
      const formData = await request.formData();
      const file = formData.get('file');
      const description = formData.get('description') || '';
      if (!file) return NextResponse.json({ error: 'File is required' }, { status: 400 });
      // Upload to Supabase Storage
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const filePath = `clientproof/files/${Date.now()}-${file.name}`;
      const { data, error } = await supabase.storage.from('files').upload(filePath, buffer, {
        contentType: file.type,
        upsert: false,
      });
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      // Get public URL
      const { data: publicUrlData } = supabase.storage.from('files').getPublicUrl(filePath);
      const sharedFile = new SharedFile({
        projectId,
        userId,
        type: 'file',
        url: publicUrlData.publicUrl,
        description,
        originalName: file.name,
        fileType: file.type,
      });
      await sharedFile.save();
      return NextResponse.json(sharedFile, { status: 201 });
    } else {
      return NextResponse.json({ error: 'Unsupported content type' }, { status: 400 });
    }
  } catch (error) {
    console.error('Error uploading file/link:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// PUT - Edit file/link (description only)
export async function PUT(request, { params }) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { id: projectId } = params;
    await connectDB();
    const body = await request.json();
    const { fileId, description } = body;
    if (!fileId) return NextResponse.json({ error: 'fileId is required' }, { status: 400 });
    const sharedFile = await SharedFile.findOneAndUpdate(
      { _id: fileId, projectId, userId },
      { description },
      { new: true }
    );
    if (!sharedFile) return NextResponse.json({ error: 'File not found' }, { status: 404 });
    return NextResponse.json(sharedFile);
  } catch (error) {
    console.error('Error editing file:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// DELETE - Delete file/link
export async function DELETE(request, { params }) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { id: projectId } = params;
    await connectDB();
    const body = await request.json();
    const { fileId } = body;
    if (!fileId) return NextResponse.json({ error: 'fileId is required' }, { status: 400 });
    const sharedFile = await SharedFile.findOneAndDelete({ _id: fileId, projectId, userId });
    if (!sharedFile) return NextResponse.json({ error: 'File not found' }, { status: 404 });
    // If file, delete from Supabase Storage
    if (sharedFile.type === 'file') {
      // Extract the file path from the public URL
      // Example: https://<project>.supabase.co/storage/v1/object/public/files/clientproof/files/12345-filename.pdf
      const urlParts = sharedFile.url.split('/files/');
      if (urlParts.length === 2) {
        const filePath = 'clientproof/files/' + urlParts[1];
        try {
          await supabase.storage.from('files').remove([filePath]);
        } catch (e) {
          console.error('Error deleting from Supabase Storage:', e);
        }
      }
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting file:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
} 