import { NextRequest, NextResponse } from 'next/server';
import { getCollection } from '@/lib/mongodb';
import { verifyAuthHeader } from '@/lib/auth';
import { CreateJobSchema } from '@/lib/validation';
import { ObjectId } from 'mongodb';

export async function GET(request: NextRequest) {
  try {
    const jobsCollection = await getCollection('jobs');
    
    // Get query parameters for filtering
    const searchParams = request.nextUrl.searchParams;
    const category = searchParams.get('category');
    const location = searchParams.get('location');
    const status = searchParams.get('status') || 'active';

    let query: any = { status };
    
    if (category) query.category = category;
    if (location) query.location = { $regex: location, $options: 'i' };

    const jobs = await jobsCollection.find(query).toArray();
    
    return NextResponse.json({ jobs });
  } catch (error) {
    console.error('Fetch jobs error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = verifyAuthHeader(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Only providers can create jobs
    if (user.role !== 'provider') {
      return NextResponse.json(
        { error: 'Only providers can create jobs' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const parsed = CreateJobSchema.safeParse(body);
    
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.errors },
        { status: 400 }
      );
    }

    const jobsCollection = await getCollection('jobs');
    const result = await jobsCollection.insertOne({
      ...parsed.data,
      providerId: new ObjectId(user.userId),
      createdAt: new Date(),
      updatedAt: new Date(),
      applicantsCount: 0,
    });

    return NextResponse.json(
      {
        message: 'Job created successfully',
        jobId: result.insertedId.toString(),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create job error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
