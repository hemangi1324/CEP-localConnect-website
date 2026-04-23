'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

interface Campaign {
  _id: string;
  name: string;
  description: string;
  cause: string;
  targetVolunteers: number;
  currentVolunteers: number;
  duration: string;
  location: string;
  status: string;
}

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCause, setSelectedCause] = useState('');

  const causes = ['education', 'environment', 'health', 'community', 'disaster', 'elderly', 'other'];

  useEffect(() => {
    fetchCampaigns();
  }, [selectedCause]);

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ status: 'active' });
      if (selectedCause) params.append('cause', selectedCause);

      const response = await fetch(`/api/campaigns?${params}`);
      if (response.ok) {
        const data = await response.json();
        setCampaigns(data.campaigns);
      }
    } catch (error) {
      console.error('Failed to fetch campaigns:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Volunteer Campaigns</h1>
          <p className="text-slate-600 mt-2">Make a difference by volunteering for campaigns that matter</p>
        </div>

        {/* Filters */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Filter Campaigns</CardTitle>
          </CardHeader>
          <CardContent>
            <div>
              <label className="block text-sm font-medium text-slate-900 mb-2">
                Cause
              </label>
              <select
                value={selectedCause}
                onChange={(e) => setSelectedCause(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Causes</option>
                {causes.map((cause) => (
                  <option key={cause} value={cause}>
                    {cause.charAt(0).toUpperCase() + cause.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Campaigns List */}
        {loading ? (
          <div className="text-center py-12">Loading campaigns...</div>
        ) : campaigns.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-slate-600">No campaigns found matching your criteria</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {campaigns.map((campaign) => {
              const progress = (campaign.currentVolunteers / campaign.targetVolunteers) * 100;
              return (
                <Card key={campaign._id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle className="text-xl">{campaign.name}</CardTitle>
                    <CardDescription>{campaign.location}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-slate-700 line-clamp-2">{campaign.description}</p>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-600">Cause:</span>
                        <span className="font-medium text-slate-900">{campaign.cause}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-600">Duration:</span>
                        <span className="font-medium text-slate-900">{campaign.duration}</span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-slate-600">Volunteers</span>
                        <span className="text-sm font-medium text-slate-900">
                          {campaign.currentVolunteers}/{campaign.targetVolunteers}
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2">
                        <div
                          className="bg-green-500 h-2 rounded-full transition-all"
                          style={{ width: `${Math.min(progress, 100)}%` }}
                        />
                      </div>
                    </div>

                    <Link href={`/campaigns/${campaign._id}`} className="w-full block">
                      <Button className="w-full bg-green-600 hover:bg-green-700">
                        View Campaign
                      </Button>
                    </Link>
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
