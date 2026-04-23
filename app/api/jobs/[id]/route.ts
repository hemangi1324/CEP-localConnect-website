import { NextRequest, NextResponse } from 'next/server';
import { getCollection } from '@/lib/mongodb';
import { verifyAuthHeader } from '@/lib/auth';
import { ObjectId } from 'mongodb';

export async function GET(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await props.params;
    const jobsCollection = await getCollection('jobs');
    
    const job = await jobsCollection.findOne({ _id: new ObjectId(id) });
    if (!job) {
      return NextResponse.json(
        { error: 'Job not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ job });
  } catch (error) {
    console.error('Fetch job error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  try {
    const user = verifyAuthHeader(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = await props.params;
    const jobsCollection = await getCollection('jobs');
    
    const job = await jobsCollection.findOne({ _id: new ObjectId(id) });
    if (!job) {
      return NextResponse.json(
        { error: 'Job not found' },
        { status: 404 }
      );
    }

    // Only the job creator can update
    if (job.providerId.toString() !== user.userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { title, description, requiredSkills, hourlyRate, location, category, status } = body;

    const result = await jobsCollection.updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          title: title || job.title,
          description: description || job.description,
          requiredSkills: requiredSkills || job.requiredSkills,
          hourlyRate: hourlyRate || job.hourlyRate,
          location: location || job.location,
          category: category || job.category,
          status: status || job.status,
          updatedAt: new Date(),
        },
      }
    );

    return NextResponse.json({
      message: 'Job updated successfully',
    });
  } catch (error) {
    console.error('Update job error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  try {
    const user = verifyAuthHeader(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = await props.params;
    const jobsCollection = await getCollection('jobs');
    
    const job = await jobsCollection.findOne({ _id: new ObjectId(id) });
    if (!job) {
      return NextResponse.json(
        { error: 'Job not found' },
        { status: 404 }
      );
    }

    if (job.providerId.toString() !== user.userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      );
    }

    await jobsCollection.deleteOne({ _id: new ObjectId(id) });

    return NextResponse.json({
      message: 'Job deleted successfully',
    });
  } catch (error) {
    console.error('Delete job error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
