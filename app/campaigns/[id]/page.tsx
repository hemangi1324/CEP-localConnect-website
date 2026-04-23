'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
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

export default function CampaignDetailPage({ params: propsParams }: { params: Promise<{ id: string }> }) {
  const [params, setParams] = useState<{ id: string } | null>(null);
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [loading, setLoading] = useState(true);
  const [volunteering, setVolunteering] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { user, token } = useAuth();

  useEffect(() => {
    propsParams.then(setParams);
  }, [propsParams]);

  useEffect(() => {
    if (params) {
      fetchCampaign();
    }
  }, [params]);

  const fetchCampaign = async () => {
    if (!params) return;
    try {
      setLoading(true);
      const response = await fetch(`/api/campaigns/${params.id}`);
      if (response.ok) {
        const data = await response.json();
        setCampaign(data.campaign);
      }
    } catch (err) {
      setError('Failed to load campaign details');
    } finally {
      setLoading(false);
    }
  };

  const handleVolunteer = async () => {
    if (!token) {
      setError('Please sign in to volunteer');
      return;
    }

    if (user?.role !== 'worker') {
      setError('Only workers can volunteer');
      return;
    }

    setVolunteering(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`/api/campaigns/${params?.id}/volunteer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to volunteer');
      }

      setSuccess('Successfully joined the campaign!');
      setMessage('');
      fetchCampaign();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setVolunteering(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center">Loading campaign details...</div>;
  }

  if (!campaign) {
    return (
      <div className="min-h-screen bg-slate-50 py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-slate-600 mb-4">Campaign not found</p>
              <Link href="/campaigns">
                <Button variant="outline">Back to Campaigns</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const progress = (campaign.currentVolunteers / campaign.targetVolunteers) * 100;
  const isFull = campaign.currentVolunteers >= campaign.targetVolunteers;

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <Link href="/campaigns" className="text-blue-600 hover:underline mb-6 block">
          ← Back to Campaigns
        </Link>

        <Card className="mb-6">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-3xl mb-2">{campaign.name}</CardTitle>
                <CardDescription className="text-base">{campaign.location}</CardDescription>
              </div>
              <span className="text-xs font-semibold px-3 py-1 rounded bg-green-100 text-green-800 capitalize">
                {campaign.status}
              </span>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-slate-900 mb-3">Description</h3>
              <p className="text-slate-700 leading-relaxed">{campaign.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-slate-600">Cause</p>
                <p className="font-medium text-slate-900 capitalize">{campaign.cause}</p>
              </div>
              <div>
                <p className="text-sm text-slate-600">Duration</p>
                <p className="font-medium text-slate-900">{campaign.duration}</p>
              </div>
            </div>

            {/* Progress Bar */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-sm font-semibold text-slate-900">Volunteers Needed</h3>
                <span className="text-sm font-medium text-slate-900">
                  {campaign.currentVolunteers}/{campaign.targetVolunteers}
                </span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-3">
                <div
                  className="bg-green-500 h-3 rounded-full transition-all"
                  style={{ width: `${Math.min(progress, 100)}%` }}
                />
              </div>
              {isFull && (
                <p className="text-sm text-green-600 font-medium mt-2">Campaign is full!</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Volunteer Form */}
        {user?.role === 'worker' && !isFull && (
          <Card>
            <CardHeader>
              <CardTitle>Join This Campaign</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-900 mb-2">
                  Message (Optional)
                </label>
                <Textarea
                  placeholder="Tell us why you want to volunteer..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="min-h-32"
                />
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                  {error}
                </div>
              )}

              {success && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
                  {success}
                </div>
              )}

              <Button
                onClick={handleVolunteer}
                disabled={volunteering}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                {volunteering ? 'Joining...' : 'Join Campaign'}
              </Button>
            </CardContent>
          </Card>
        )}

        {!user && (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-slate-600 mb-4">Sign in to volunteer for this campaign</p>
              <Link href="/login">
                <Button className="bg-green-600 hover:bg-green-700">Sign In</Button>
              </Link>
            </CardContent>
          </Card>
        )}

        {user?.role !== 'worker' && user && (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-slate-600">Only workers can volunteer</p>
            </CardContent>
          </Card>
        )}

        {isFull && (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-slate-600">This campaign has reached its volunteer quota</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
