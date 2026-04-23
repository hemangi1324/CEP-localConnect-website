'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

export default function OrganizerDashboard() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [campaigns, setCampaigns] = useState<any[]>([]);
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
      fetchCampaigns();
      fetchVolunteers();
    }
  }, [user]);

  const fetchCampaigns = async () => {
    try {
      const response = await fetch('/api/campaigns', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        const organizerCampaigns = data.campaigns.filter(
          (c: any) => c.organizerId === user?.id
        );
        setCampaigns(organizerCampaigns);
      }
    } catch (error) {
      console.error('Failed to fetch campaigns:', error);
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

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Welcome, {user.name}!</h1>
          <p className="text-slate-600 mt-2">Manage your volunteer campaigns</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">{campaigns.length}</CardTitle>
              <CardDescription>Active Campaigns</CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">{volunteers.length}</CardTitle>
              <CardDescription>Total Volunteers</CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">
                {campaigns.reduce((sum: number, c: any) => sum + c.currentVolunteers, 0)}
              </CardTitle>
              <CardDescription>Recruited Volunteers</CardDescription>
            </CardHeader>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Active Campaigns */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Your Campaigns</CardTitle>
                <Link href="/organizer/create-campaign">
                  <Button size="sm" className="bg-green-600 hover:bg-green-700">
                    Create Campaign
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {campaigns.length === 0 ? (
                <p className="text-slate-600">No campaigns created yet</p>
              ) : (
                <div className="space-y-4">
                  {campaigns.slice(0, 5).map((campaign: any) => (
                    <div
                      key={campaign._id}
                      className="p-3 bg-slate-50 rounded-lg border border-slate-200"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <p className="font-medium text-slate-900">{campaign.name}</p>
                          <p className="text-sm text-slate-600">{campaign.cause}</p>
                          <p className="text-xs text-slate-500 mt-1">
                            {campaign.currentVolunteers}/{campaign.targetVolunteers} volunteers
                          </p>
                        </div>
                        <span
                          className={`text-xs font-semibold px-2 py-1 rounded ${
                            campaign.status === 'active'
                              ? 'bg-green-100 text-green-800'
                              : campaign.status === 'paused'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-slate-200 text-slate-800'
                          }`}
                        >
                          {campaign.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <Link href="/organizer/my-campaigns">
                <Button className="w-full mt-4" variant="outline">
                  View All Campaigns
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Volunteers */}
          <Card>
            <CardHeader>
              <CardTitle>Volunteers</CardTitle>
            </CardHeader>
            <CardContent>
              {volunteers.length === 0 ? (
                <p className="text-slate-600">No volunteers yet</p>
              ) : (
                <div className="space-y-4">
                  {volunteers.slice(0, 5).map((v: any) => (
                    <div
                      key={v._id}
                      className="p-3 bg-slate-50 rounded-lg border border-slate-200"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-slate-900">Volunteer</p>
                          <p className="text-sm text-slate-600">Joined: {new Date(v.joinedAt).toLocaleDateString()}</p>
                        </div>
                        <span className="text-xs font-semibold px-2 py-1 rounded bg-green-100 text-green-800">
                          {v.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <Link href="/organizer/volunteers">
                <Button className="w-full mt-4" variant="outline">
                  View All Volunteers
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
