'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import Link from 'next/link';
import ProfileForm from '@/components/profile/ProfileForm';

interface Job {
  _id: string;
  title: string;
  description: string;
  category: string;
  hourlyRate: number;
  location: string;
  requiredSkills: string[];
  applicantsCount: number;
  status: string;
}

export default function JobDetailPage({ params: propsParams }: { params: Promise<{ id: string }> }) {
  const [params, setParams] = useState<{ id: string } | null>(null);
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { user, token } = useAuth();
  
  const isProfileComplete = user && (user.skills && user.skills.length > 0) && user.experience && user.preferredRole;

  useEffect(() => {
    propsParams.then(setParams);
  }, [propsParams]);

  useEffect(() => {
    if (params) {
      fetchJob();
    }
  }, [params]);

  const fetchJob = async () => {
    if (!params) return;
    try {
      setLoading(true);
      const response = await fetch(`/api/jobs/${params.id}`);
      if (response.ok) {
        const data = await response.json();
        setJob(data.job);
      }
    } catch (err) {
      setError('Failed to load job details');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    if (!token) {
      setError('Please sign in to apply');
      return;
    }

    if (user?.role !== 'worker') {
      setError('Only workers can apply for jobs');
      return;
    }

    setApplying(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`/api/jobs/${params?.id}/apply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ coverLetter }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to apply');
      }

      setSuccess('Application submitted successfully!');
      setCoverLetter('');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center">Loading job details...</div>;
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-slate-50 py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-slate-600 mb-4">Job not found</p>
              <Link href="/jobs">
                <Button variant="outline">Back to Jobs</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <Link href="/jobs" className="text-blue-600 hover:underline mb-6 block">
          ← Back to Jobs
        </Link>

        <Card className="mb-8 border-none shadow-md overflow-hidden bg-white/80 backdrop-blur-sm rounded-2xl">
          <div className="h-4 bg-gradient-to-r from-blue-500 to-indigo-600 w-full" />
          <CardHeader className="pt-8 pb-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <CardTitle className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-2">{job.title}</CardTitle>
                <CardDescription className="text-base flex items-center text-slate-600">
                  <svg className="w-5 h-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {job.location}
                </CardDescription>
              </div>
              <div className="bg-green-50 px-6 py-3 rounded-xl border border-green-100">
                <span className="text-3xl font-bold text-green-600">₹{job.hourlyRate}<span className="text-lg text-green-700/60 font-medium">/hr</span></span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-slate-900 mb-3">Description</h3>
              <p className="text-slate-700 leading-relaxed">{job.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-slate-600">Category</p>
                <p className="font-medium text-slate-900 capitalize">{job.category}</p>
              </div>
              <div>
                <p className="text-sm text-slate-600">Status</p>
                <p className="font-medium text-slate-900 capitalize">{job.status}</p>
              </div>
              <div>
                <p className="text-sm text-slate-600">Applications</p>
                <p className="font-medium text-slate-900">{job.applicantsCount}</p>
              </div>
            </div>

            {job.requiredSkills.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-3">Required Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {job.requiredSkills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-block bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Apply Form */}
        {user?.role === 'worker' && (
          <div className="mt-8">
            {!isProfileComplete ? (
              <ProfileForm onSuccess={() => window.location.reload()} />
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>Apply for This Job</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-900 mb-2">
                      Cover Letter (Optional)
                    </label>
                    <Textarea
                      placeholder="Tell the provider why you're a good fit for this job..."
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value)}
                      className="min-h-32 focus:ring-2 focus:ring-blue-500 rounded-lg"
                    />
                  </div>

                  {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md shadow-sm">
                      {error}
                    </div>
                  )}

                  {success && (
                    <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md shadow-sm">
                      {success}
                    </div>
                  )}

                  <Button
                    onClick={handleApply}
                    disabled={applying}
                    className="w-full bg-blue-600 hover:bg-blue-700 py-6 text-lg rounded-lg shadow hover:-translate-y-0.5 transition-transform"
                  >
                    {applying ? 'Submitting Application...' : 'Submit Application'}
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {!user && (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-slate-600 mb-4">Sign in to apply for this job</p>
              <Link href="/login">
                <Button className="bg-blue-600 hover:bg-blue-700">Sign In</Button>
              </Link>
            </CardContent>
          </Card>
        )}

        {user?.role !== 'worker' && user && (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-slate-600">Only workers can apply for jobs</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
