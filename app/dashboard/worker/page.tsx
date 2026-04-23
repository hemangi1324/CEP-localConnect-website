'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

export default function WorkerDashboard() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [applications, setApplications] = useState<any[]>([]);
  const [volunteers, setVolunteers] = useState<any[]>([]);
  const [appLoading, setAppLoading] = useState(true);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    } else if (user && user.role !== 'worker') {
      router.push(`/dashboard/${user.role}`);
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    if (user) {
      fetchApplications();
      fetchVolunteers();
    }
  }, [user]);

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

  const fetchVolunteers = async () => {
    try {
      const response = await fetch('/api/volunteers', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setVolunteers(data.volunteers);
      }
    } catch (error) {
      console.error('Failed to fetch volunteers:', error);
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
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Welcome, {user.name}!</h1>
          <p className="text-slate-600 mt-2">Manage your job applications and volunteer activities</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">{applications.length}</CardTitle>
              <CardDescription>Active Applications</CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">{volunteers.length}</CardTitle>
              <CardDescription>Volunteer Activities</CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">
                {applications.filter((a: any) => a.status === 'accepted').length}
              </CardTitle>
              <CardDescription>Accepted</CardDescription>
            </CardHeader>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Applications */}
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
                          <p className="font-medium text-slate-900">Job Application</p>
                          <p className="text-sm text-slate-600">Status: {app.status}</p>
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
              <Link href="/jobs">
                <Button className="w-full mt-4 bg-blue-600 hover:bg-blue-700">
                  Browse More Jobs
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Volunteer Activities */}
          <Card>
            <CardHeader>
              <CardTitle>Volunteer Activities</CardTitle>
            </CardHeader>
            <CardContent>
              {volunteers.length === 0 ? (
                <p className="text-slate-600">No volunteer activities yet</p>
              ) : (
                <div className="space-y-4">
                  {volunteers.slice(0, 5).map((v: any) => (
                    <div
                      key={v._id}
                      className="p-3 bg-slate-50 rounded-lg border border-slate-200"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-slate-900">Campaign</p>
                          <p className="text-sm text-slate-600">Status: {v.status}</p>
                        </div>
                        <span className="text-xs font-semibold px-2 py-1 rounded bg-green-100 text-green-800">
                          {v.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <Link href="/campaigns">
                <Button className="w-full mt-4 bg-blue-600 hover:bg-blue-700">
                  Browse Campaigns
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
