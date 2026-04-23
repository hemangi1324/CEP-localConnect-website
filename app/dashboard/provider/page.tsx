'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

export default function ProviderDashboard() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [jobs, setJobs] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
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
      fetchApplications();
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
        // Filter jobs created by this provider
        const providerJobs = data.jobs.filter((job: any) => job.providerId === user?.id);
        setJobs(providerJobs);
      }
    } catch (error) {
      console.error('Failed to fetch jobs:', error);
    }
  };

  const fetchApplications = async () => {
    try {
      const response = await fetch('/api/applications', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setApplications(data.applications);
      }
    } catch (error) {
      console.error('Failed to fetch applications:', error);
    } finally {
      setAppLoading(false);
    }
  };

  if (isLoading || appLoading) {
    return <div className="p-8">Loading...</div>;
  }

  if (!user) {
    return null;
  }

  const pendingApplications = applications.filter((a: any) => a.status === 'pending').length;

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Welcome, {user.name}!</h1>
          <p className="text-slate-600 mt-2">Manage your job postings and applicants</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">{jobs.length}</CardTitle>
              <CardDescription>Active Jobs</CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">{applications.length}</CardTitle>
              <CardDescription>Total Applications</CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl text-yellow-600">{pendingApplications}</CardTitle>
              <CardDescription>Pending Review</CardDescription>
            </CardHeader>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Active Jobs */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Your Job Postings</CardTitle>
                <Link href="/provider/create-job">
                  <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                    Post New Job
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {jobs.length === 0 ? (
                <p className="text-slate-600">No jobs posted yet</p>
              ) : (
                <div className="space-y-4">
                  {jobs.slice(0, 5).map((job: any) => (
                    <div
                      key={job._id}
                      className="p-3 bg-slate-50 rounded-lg border border-slate-200"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-slate-900">{job.title}</p>
                          <p className="text-sm text-slate-600">${job.hourlyRate}/hr • {job.location}</p>
                          <p className="text-xs text-slate-500 mt-1">{job.applicantsCount} applicants</p>
                        </div>
                        <span
                          className={`text-xs font-semibold px-2 py-1 rounded ${
                            job.status === 'active'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-slate-200 text-slate-800'
                          }`}
                        >
                          {job.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <Link href="/provider/my-jobs">
                <Button className="w-full mt-4" variant="outline">
                  View All Jobs
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Pending Applications */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Applications</CardTitle>
            </CardHeader>
            <CardContent>
              {applications.length === 0 ? (
                <p className="text-slate-600">No applications yet</p>
              ) : (
                <div className="space-y-4">
                  {applications.slice(0, 5).map((app: any) => (
                    <div
                      key={app._id}
                      className="p-3 bg-slate-50 rounded-lg border border-slate-200"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-slate-900">{app.applicant?.name || 'Application'}</p>
                          <p className="text-sm text-slate-600">Job ID: {app.jobId}</p>
                        </div>
                        <span
                          className={`text-xs font-semibold px-2 py-1 rounded ${
                            app.status === 'accepted'
                              ? 'bg-green-100 text-green-800'
                              : app.status === 'rejected'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {app.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <Link href="/provider/applications">
                <Button className="w-full mt-4" variant="outline">
                  Review All Applications
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
