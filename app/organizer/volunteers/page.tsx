'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function VolunteersPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [volunteers, setVolunteers] = useState<any[]>([]);
  const [appLoading, setAppLoading] = useState(true);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    } else if (user && user.role !== 'organizer') {
      router.push(`/dashboard/${user.role}`);
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    if (user) {
      fetchVolunteers();
    }
  }, [user]);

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

  const activeVolunteers = volunteers.filter(v => v.status === 'accepted').length;

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Volunteers</h1>
          <p className="text-slate-600 mt-2">Manage volunteers for your campaigns</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">{volunteers.length}</CardTitle>
              <CardDescription>Total Volunteers</CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">{activeVolunteers}</CardTitle>
              <CardDescription>Active Volunteers</CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">
                {volunteers.filter(v => v.status === 'accepted').length}
              </CardTitle>
              <CardDescription>Accepted</CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Volunteers List */}
        {volunteers.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-slate-600">No volunteers yet</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {volunteers.map(volunteer => (
              <Card key={volunteer._id}>
                <CardContent className="py-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-900 text-lg">
                        Volunteer #{volunteer._id.slice(0, 8)}
                      </h3>
                      <p className="text-slate-600 text-sm">
                        Campaign ID: {volunteer.campaignId}
                      </p>
                      {volunteer.message && (
                        <div className="mt-4 p-3 bg-slate-50 rounded border border-slate-200">
                          <p className="text-sm text-slate-600 font-medium mb-2">Message:</p>
                          <p className="text-slate-700 text-sm">{volunteer.message}</p>
                        </div>
                      )}
                      <p className="text-xs text-slate-500 mt-3">
                        Joined: {new Date(volunteer.joinedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="text-xs font-semibold px-3 py-1 rounded bg-green-100 text-green-800 capitalize">
                      {volunteer.status}
                    </span>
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
