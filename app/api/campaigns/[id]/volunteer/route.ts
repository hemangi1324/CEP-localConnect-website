import { NextRequest, NextResponse } from 'next/server';
import { getCollection } from '@/lib/mongodb';
import { verifyAuthHeader } from '@/lib/auth';
import { VolunteerApplicationSchema } from '@/lib/validation';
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
        { error: 'Only workers can volunteer' },
        { status: 403 }
      );
    }

    const { id } = await props.params;
    const body = await request.json();
    
    const parsed = VolunteerApplicationSchema.safeParse({ campaignId: id, ...body });
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.errors },
        { status: 400 }
      );
    }

    // Check if campaign exists
    const campaignsCollection = await getCollection('campaigns');
    const campaign = await campaignsCollection.findOne({ _id: new ObjectId(id) });
    if (!campaign) {
      return NextResponse.json(
        { error: 'Campaign not found' },
        { status: 404 }
      );
    }

    // Check if already volunteered
    const volunteerCollection = await getCollection('volunteers');
    const existingVolunteer = await volunteerCollection.findOne({
      workerId: new ObjectId(user.userId),
      campaignId: new ObjectId(id),
    });

    if (existingVolunteer) {
      return NextResponse.json(
        { error: 'Already volunteered for this campaign' },
        { status: 409 }
      );
    }

    // Check if campaign is full
    if (campaign.currentVolunteers >= campaign.targetVolunteers) {
      return NextResponse.json(
        { error: 'Campaign is full' },
        { status: 409 }
      );
    }

    // Create volunteer record
    const result = await volunteerCollection.insertOne({
      workerId: new ObjectId(user.userId),
      campaignId: new ObjectId(id),
      organizerId: campaign.organizerId,
      message: parsed.data.message || '',
      status: 'accepted',
      joinedAt: new Date(),
      updatedAt: new Date(),
    });

    // Increment current volunteers
    await campaignsCollection.updateOne(
      { _id: new ObjectId(id) },
      { $inc: { currentVolunteers: 1 } }
    );

    return NextResponse.json(
      {
        message: 'Volunteer application submitted successfully',
        volunteerId: result.insertedId.toString(),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Volunteer error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
