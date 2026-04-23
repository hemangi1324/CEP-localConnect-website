import { NextRequest, NextResponse } from 'next/server';
import { getCollection } from '@/lib/mongodb';
import { verifyAuthHeader } from '@/lib/auth';
import { ObjectId } from 'mongodb';

export async function GET(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await props.params;
    const campaignsCollection = await getCollection('campaigns');
    
    const campaign = await campaignsCollection.findOne({ _id: new ObjectId(id) });
    if (!campaign) {
      return NextResponse.json(
        { error: 'Campaign not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ campaign });
  } catch (error) {
    console.error('Fetch campaign error:', error);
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
    const campaignsCollection = await getCollection('campaigns');
    
    const campaign = await campaignsCollection.findOne({ _id: new ObjectId(id) });
    if (!campaign) {
      return NextResponse.json(
        { error: 'Campaign not found' },
        { status: 404 }
      );
    }

    if (campaign.organizerId.toString() !== user.userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { name, description, cause, targetVolunteers, duration, location, status } = body;

    await campaignsCollection.updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          name: name || campaign.name,
          description: description || campaign.description,
          cause: cause || campaign.cause,
          targetVolunteers: targetVolunteers || campaign.targetVolunteers,
          duration: duration || campaign.duration,
          location: location || campaign.location,
          status: status || campaign.status,
          updatedAt: new Date(),
        },
      }
    );

    return NextResponse.json({
      message: 'Campaign updated successfully',
    });
  } catch (error) {
    console.error('Update campaign error:', error);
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
    const campaignsCollection = await getCollection('campaigns');
    
    const campaign = await campaignsCollection.findOne({ _id: new ObjectId(id) });
    if (!campaign) {
      return NextResponse.json(
        { error: 'Campaign not found' },
        { status: 404 }
      );
    }

    if (campaign.organizerId.toString() !== user.userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      );
    }

    await campaignsCollection.deleteOne({ _id: new ObjectId(id) });

    return NextResponse.json({
      message: 'Campaign deleted successfully',
    });
  } catch (error) {
    console.error('Delete campaign error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
