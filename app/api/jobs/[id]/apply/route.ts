import { NextRequest, NextResponse } from 'next/server';
import { getCollection } from '@/lib/mongodb';
import { verifyAuthHeader } from '@/lib/auth';
import { ApplicationSchema } from '@/lib/validation';
import { ObjectId } from 'mongodb';

export async function POST(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  try {
    const user = verifyAuthHeader(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    if (user.role !== 'worker') {
      return NextResponse.json(
        { error: 'Only workers can apply for jobs' },
        { status: 403 }
      );
    }

    const usersCollection = await getCollection('users');
    const fullUser = await usersCollection.findOne({ _id: new ObjectId(user.userId) });
    if (!fullUser || !fullUser.skills || fullUser.skills.length === 0 || !fullUser.experience || !fullUser.preferredRole) {
      return NextResponse.json(
        { error: 'Please complete your profile before applying' },
        { status: 400 }
      );
    }

    const { id } = await props.params;
    const body = await request.json();
    
    const parsed = ApplicationSchema.safeParse({ jobId: id, ...body });
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.errors },
        { status: 400 }
      );
    }

    // Check if job exists
    const jobsCollection = await getCollection('jobs');
    const job = await jobsCollection.findOne({ _id: new ObjectId(id) });
    if (!job) {
      return NextResponse.json(
        { error: 'Job not found' },
        { status: 404 }
      );
    }

    // Check if already applied
    const applicationsCollection = await getCollection('applications');
    const existingApplication = await applicationsCollection.findOne({
      workerId: new ObjectId(user.userId),
      jobId: new ObjectId(id),
    });

    if (existingApplication) {
      return NextResponse.json(
        { error: 'Already applied for this job' },
        { status: 409 }
      );
    }

    // Create application
    const result = await applicationsCollection.insertOne({
      workerId: new ObjectId(user.userId),
      jobId: new ObjectId(id),
      providerId: job.providerId,
      coverLetter: parsed.data.coverLetter || '',
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Increment applicants count
    await jobsCollection.updateOne(
      { _id: new ObjectId(id) },
      { $inc: { applicantsCount: 1 } }
    );

    return NextResponse.json(
      {
        message: 'Application submitted successfully',
        applicationId: result.insertedId.toString(),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Apply job error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
