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

    const applicationsCollection = await getCollection('applications');
    const usersCollection = await getCollection('users');
    let applications = [];

    if (user.role === 'provider') {
      // Get applications for provider's jobs
      const rawApps = await applicationsCollection
        .find({ providerId: new ObjectId(user.userId) })
        .toArray();
        
      applications = await Promise.all(rawApps.map(async (app: any) => {
        const worker = await usersCollection.findOne({ _id: app.workerId });
        return {
          ...app,
          applicant: worker ? {
            name: worker.name,
            skills: worker.skills,
            experience: worker.experience,
            preferredRole: worker.preferredRole,
            resume: worker.resume
          } : null
        };
      }));
    } else if (user.role === 'worker') {
      // Get worker's applications
      applications = await applicationsCollection
        .find({ workerId: new ObjectId(user.userId) })
        .toArray();
    }

    return NextResponse.json({ applications });
  } catch (error) {
    console.error('Fetch applications error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
