import { NextRequest, NextResponse } from 'next/server';
import { getCollection } from '@/lib/mongodb';
import { verifyAuthHeader } from '@/lib/auth';
import { UpdateProfileSchema } from '@/lib/validation';
import { ObjectId } from 'mongodb';

export async function PUT(request: NextRequest) {
  try {
    const user = verifyAuthHeader(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    
    const parsed = UpdateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.errors },
        { status: 400 }
      );
    }

    const usersCollection = await getCollection('users');
    
    // Process base64 resume if it exists, potentially enforcing a size limit here
    // In our simplified version, we just store it as string.
    if (parsed.data.resume && parsed.data.resume.length > 5 * 1024 * 1024) { // Roughly 5MB limit
        return NextResponse.json({ error: 'Resume file size too large' }, { status: 400 });
    }

    const result = await usersCollection.updateOne(
      { _id: new ObjectId(user.userId) },
      { 
        $set: {
          skills: parsed.data.skills,
          preferredRole: parsed.data.preferredRole,
          experience: parsed.data.experience,
          bio: parsed.data.bio,
          location: parsed.data.location,
          resume: parsed.data.resume,
          updatedAt: new Date()
        } 
      }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json(
      { message: 'Profile updated successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Profile update error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
