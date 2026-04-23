import { NextRequest, NextResponse } from 'next/server';
import { getCollection } from '@/lib/mongodb';
import { verifyAuthHeader } from '@/lib/auth';
import { CreateCampaignSchema } from '@/lib/validation';
import { ObjectId } from 'mongodb';

export async function GET(request: NextRequest) {
  try {
    const campaignsCollection = await getCollection('campaigns');
    
    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get('status') || 'active';
    const cause = searchParams.get('cause');

    let query: any = { status };
    if (cause) query.cause = cause;

    const campaigns = await campaignsCollection.find(query).toArray();
    
    return NextResponse.json({ campaigns });
  } catch (error) {
    console.error('Fetch campaigns error:', error);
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

    // Only organizers can create campaigns
    if (user.role !== 'organizer') {
      return NextResponse.json(
        { error: 'Only organizers can create campaigns' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const parsed = CreateCampaignSchema.safeParse(body);
    
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.errors },
        { status: 400 }
      );
    }

    const campaignsCollection = await getCollection('campaigns');
    const result = await campaignsCollection.insertOne({
      ...parsed.data,
      organizerId: new ObjectId(user.userId),
      currentVolunteers: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return NextResponse.json(
      {
        message: 'Campaign created successfully',
        campaignId: result.insertedId.toString(),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create campaign error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
