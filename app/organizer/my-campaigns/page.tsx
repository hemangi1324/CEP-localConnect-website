'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import Link from 'next/link';

export default function MyCampaignsPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [campaigns, setCampaigns] = useState<any[]>([]);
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
        setCampaigns(data.campaigns);
      }
    } catch (error) {
      console.error('Failed to fetch campaigns:', error);
    } finally {
      setAppLoading(false);
    }
  };

  const handleDelete = async (campaignId: string) => {
    if (confirm('Are you sure you want to delete this campaign?')) {
      try {
        const response = await fetch(`/api/campaigns/${campaignId}`, {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });
        if (response.ok) {
          fetchCampaigns();
        }
      } catch (error) {
        console.error('Failed to delete campaign:', error);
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
            <h1 className="text-3xl font-bold text-slate-900">My Campaigns</h1>
            <p className="text-slate-600 mt-2">All your volunteer campaigns</p>
          </div>
          <Link href="/organizer/create-campaign">
            <Button className="bg-green-600 hover:bg-green-700">Create Campaign</Button>
          </Link>
        </div>

        {campaigns.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-slate-600 mb-4">You haven't created any campaigns yet</p>
              <Link href="/organizer/create-campaign">
                <Button className="bg-green-600 hover:bg-green-700">Create First Campaign</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {campaigns.map(campaign => {
              const progress = (campaign.currentVolunteers / campaign.targetVolunteers) * 100;
              return (
                <Card key={campaign._id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="py-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <h3 className="font-semibold text-slate-900 text-lg">{campaign.name}</h3>
                        <p className="text-slate-600 text-sm">{campaign.location}</p>
                        <p className="text-sm text-slate-600 mt-2 line-clamp-2">{campaign.description}</p>
                      </div>
                      <span
                        className={`text-xs font-semibold px-2 py-1 rounded whitespace-nowrap capitalize ${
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

                    <div className="space-y-2 mb-4 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-600">Cause:</span>
                        <span className="font-medium text-slate-900 capitalize">{campaign.cause}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">Volunteers:</span>
                        <span className="font-medium text-slate-900">
                          {campaign.currentVolunteers}/{campaign.targetVolunteers}
                        </span>
                      </div>
                    </div>

                    <div className="w-full bg-slate-200 rounded-full h-2 mb-4">
                      <div
                        className="bg-green-500 h-2 rounded-full transition-all"
                        style={{ width: `${Math.min(progress, 100)}%` }}
                      />
                    </div>

                    <div className="flex gap-2">
                      <Link href={`/campaigns/${campaign._id}`} className="flex-1">
                        <Button variant="outline" className="w-full">
                          View
                        </Button>
                      </Link>
                      <Button
                        variant="outline"
                        onClick={() => handleDelete(campaign._id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        Delete
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
