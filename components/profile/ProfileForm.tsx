'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { UpdateProfileSchema, UpdateProfileInput } from '@/lib/validation';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

interface ProfileFormProps {
  onSuccess?: () => void;
}

export default function ProfileForm({ onSuccess }: ProfileFormProps) {
  const { user, token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [resumeBase64, setResumeBase64] = useState<string | undefined>(user?.resume);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UpdateProfileInput>({
    resolver: zodResolver(UpdateProfileSchema),
    defaultValues: {
      skills: user?.skills || [],
      preferredRole: user?.preferredRole || '',
      experience: user?.experience || '',
      bio: user?.bio || '',
      location: user?.location || '',
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('Resume file size must be less than 5MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setResumeBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data: UpdateProfileInput) => {
    try {
      setLoading(true);
      setError('');
      setSuccess('');
      
      const payload = { ...data, resume: resumeBase64 };

      // Make skills array if it's a comma separated string
      if (typeof payload.skills === 'string') {
        payload.skills = (payload.skills as string).split(',').map(s => s.trim()).filter(Boolean);
      }

      const res = await fetch('/api/users/profile', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to update profile');
      }

      setSuccess('Profile updated successfully!');
      
      // Optionally trigger re-fetch of user in auth context or manual page reload
      // A quick reload ensures context is thoroughly updated
      if (onSuccess) {
          setTimeout(onSuccess, 1500);
      } else {
          setTimeout(() => window.location.reload(), 1500);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-xl border-slate-200">
      <CardHeader className="bg-slate-50 border-b border-slate-100 rounded-t-xl pb-6">
        <CardTitle className="text-2xl text-slate-800">Complete Your Profile</CardTitle>
        <CardDescription>
          Detailed profiles help providers find the right match for their jobs. Please fill out all required fields before applying.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-8">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          
          <div className="space-y-2">
            <Label htmlFor="preferredRole">Preferred Role / Field *</Label>
            <Input 
              id="preferredRole" 
              placeholder="e.g. Frontend Developer, Content Writer, Tutor" 
              {...register('preferredRole')} 
              className={errors.preferredRole ? 'border-red-500' : ''}
            />
            {errors.preferredRole && <p className="text-sm text-red-500">{errors.preferredRole.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="skills">Skills (comma separated) *</Label>
            <Input 
              id="skills" 
              placeholder="React, CSS, Writing, Communication" 
              {...register('skills')} 
              className={errors.skills ? 'border-red-500' : ''}
              defaultValue={user?.skills?.join(', ')}
            />
            {errors.skills && <p className="text-sm text-red-500">{errors.skills.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="experience">Experience Summary *</Label>
            <Textarea 
              id="experience" 
              placeholder="Describe your relevant work history, major achievements, and background here..." 
              {...register('experience')} 
              className={`min-h-[120px] ${errors.experience ? 'border-red-500' : ''}`}
            />
            {errors.experience && <p className="text-sm text-red-500">{errors.experience.message}</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input 
                id="location" 
                placeholder="City, Country" 
                {...register('location')} 
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="resume">Resume (PDF/Doc) optional, max 5MB</Label>
              <Input 
                id="resume" 
                type="file" 
                accept=".pdf,.doc,.docx"
                onChange={handleFileChange}
                className="cursor-pointer"
              />
              {resumeBase64 && !resumeBase64.startsWith('data:') && (
                <p className="text-xs text-green-600 mt-1">✓ Resume on file. Upload a new one to replace.</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="bio">About Me (Bio)</Label>
            <Textarea 
              id="bio" 
              placeholder="Tell providers a bit more about your passion and personality." 
              {...register('bio')} 
            />
          </div>

          {error && <div className="p-3 bg-red-50 text-red-700 rounded-md border border-red-200 text-sm">{error}</div>}
          {success && <div className="p-3 bg-green-50 text-green-700 rounded-md border border-green-200 text-sm">{success}</div>}

          <Button 
            type="submit" 
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 text-lg rounded-lg shadow-md hover:-translate-y-0.5 transition-all"
            disabled={loading}
          >
            {loading ? 'Saving Profile...' : 'Save Profile'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
