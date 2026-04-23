import { NextRequest, NextResponse } from 'next/server';
import { getCollection } from '@/lib/mongodb';
import { verifyAuthHeader } from '@/lib/auth';
import { ObjectId } from 'mongodb';

export async function GET(request: NextRequest) {
  try {
    const user = verifyAuthHeader(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const volunteerCollection = await getCollection('volunteers');
    let volunteers = [];

    if (user.role === 'organizer') {
      // Get volunteers for organizer's campaigns
      volunteers = await volunteerCollection
        .find({ organizerId: new ObjectId(user.userId) })
        .toArray();
    } else if (user.role === 'worker') {
      // Get worker's volunteer activities
      volunteers = await volunteerCollection
        .find({ workerId: new ObjectId(user.userId) })
        .toArray();
    }

    return NextResponse.json({ volunteers });
  } catch (error) {
    console.error('Fetch volunteers error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
