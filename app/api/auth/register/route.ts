import { NextRequest, NextResponse } from 'next/server';
import { getCollection } from '@/lib/mongodb';
import { hashPassword } from '@/lib/auth';
import { generateToken } from '@/lib/jwt';
import { RegisterSchema } from '@/lib/validation';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input
    const parsed = RegisterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.errors },
        { status: 400 }
      );
    }

    const { name, email, password, role, bio, location, skills, profileImage } = parsed.data;

    // Check if user already exists
    const usersCollection = await getCollection('users');
    const existingUser = await usersCollection.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { error: 'Email already registered' },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const result = await usersCollection.insertOne({
      name,
      email,
      password: hashedPassword,
      role,
      bio: bio || '',
      location: location || '',
      skills: skills || [],
      profileImage: profileImage || '',
      createdAt: new Date(),
      updatedAt: new Date(),
      isVerified: false,
    });

    const userId = result.insertedId.toString();

    // Generate token
    const token = generateToken({
      userId,
      email,
      role,
    });

    return NextResponse.json(
      {
        message: 'Registration successful',
        token,
        user: {
          id: userId,
          name,
          email,
          role,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
