'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import Link from 'next/link';

export default function MyJobsPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [jobs, setJobs] = useState<any[]>([]);
  const [appLoading, setAppLoading] = useState(true);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    } else if (user && user.role !== 'provider') {
      router.push(`/dashboard/${user.role}`);
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    if (user) {
      fetchJobs();
    }
  }, [user]);

  const fetchJobs = async () => {
    try {
      const response = await fetch('/api/jobs', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setJobs(data.jobs);
      }
    } catch (error) {
      console.error('Failed to fetch jobs:', error);
    } finally {
      setAppLoading(false);
    }
  };

  const handleDelete = async (jobId: string) => {
    if (confirm('Are you sure you want to delete this job?')) {
      try {
        const response = await fetch(`/api/jobs/${jobId}`, {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });
        if (response.ok) {
          fetchJobs();
        }
      } catch (error) {
        console.error('Failed to delete job:', error);
      }
    }
  };

  if (isLoading || appLoading) {
    return <div className="p-8">Loading...</div>;
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">My Jobs</h1>
            <p className="text-slate-600 mt-2">All your job postings</p>
          </div>
          <Link href="/provider/create-job">
            <Button className="bg-blue-600 hover:bg-blue-700">Post New Job</Button>
          </Link>
        </div>

        {jobs.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-slate-600 mb-4">You haven't posted any jobs yet</p>
              <Link href="/provider/create-job">
                <Button className="bg-blue-600 hover:bg-blue-700">Create First Job</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {jobs.map(job => (
              <Card key={job._id} className="hover:shadow-lg transition-shadow">
                <CardContent className="py-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-900 text-lg">{job.title}</h3>
                      <p className="text-slate-600 text-sm">{job.location}</p>
                      <p className="text-sm text-slate-600 mt-2 line-clamp-2">{job.description}</p>
                    </div>
                    <span
                      className={`text-xs font-semibold px-2 py-1 rounded whitespace-nowrap ${
                        job.status === 'active'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-slate-200 text-slate-800'
                      }`}
                    >
                      {job.status}
                    </span>
                  </div>

                  <div className="space-y-2 mb-4 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Rate:</span>
                      <span className="font-medium text-slate-900">${job.hourlyRate}/hr</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Applicants:</span>
                      <span className="font-medium text-slate-900">{job.applicantsCount}</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Link href={`/jobs/${job._id}`} className="flex-1">
                      <Button variant="outline" className="w-full">
                        View
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      onClick={() => handleDelete(job._id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
