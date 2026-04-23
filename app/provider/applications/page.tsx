'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function ApplicationsPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [applications, setApplications] = useState<any[]>([]);
  const [appLoading, setAppLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    } else if (user && user.role !== 'provider') {
      router.push(`/dashboard/${user.role}`);
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    if (user) {
      fetchApplications();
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

  const handleStatusChange = async (appId: string, newStatus: 'accepted' | 'rejected') => {
    try {
      const response = await fetch(`/api/applications/${appId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        fetchApplications();
      }
    } catch (error) {
      console.error('Failed to update application:', error);
    }
  };

  if (isLoading || appLoading) {
    return <div className="p-8">Loading...</div>;
  }

  if (!user) {
    return null;
  }

  const filteredApplications = applications.filter(
    app => filter === 'all' || app.status === filter
  );

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Applications</h1>
          <p className="text-slate-600 mt-2">Review and manage job applications</p>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-8 flex-wrap">
          {['all', 'pending', 'accepted', 'rejected'].map(status => (
            <Button
              key={status}
              onClick={() => setFilter(status)}
              variant={filter === status ? 'default' : 'outline'}
              className={filter === status ? 'bg-blue-600 hover:bg-blue-700' : ''}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
              {status === 'all' && ` (${applications.length})`}
              {status !== 'all' && ` (${applications.filter(a => a.status === status).length})`}
            </Button>
          ))}
        </div>

        {/* Applications List */}
        {filteredApplications.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-slate-600">
                {filter === 'all' ? 'No applications yet' : `No ${filter} applications`}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredApplications.map(app => (
              <Card key={app._id}>
                <CardContent className="py-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1 pr-4">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-slate-900 text-xl">
                          {app.applicant?.name || 'Applicant'}
                        </h3>
                        {app.applicant && <span className="bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded font-medium">Verified Profile</span>}
                      </div>

                      <p className="text-slate-500 text-sm mb-4">
                        Applied for Job ID: <span className="font-mono">{app.jobId}</span>
                      </p>

                      {app.applicant && (
                        <div className="mb-5 p-5 border border-slate-200 rounded-xl bg-white shadow-sm">
                          <p className="text-slate-800 font-medium mb-4">{app.applicant.preferredRole}</p>
                          
                          <div className="mb-4">
                            <p className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-2">Experience Summary</p>
                            <p className="text-sm text-slate-700 whitespace-pre-wrap bg-slate-50 p-3 rounded-lg border border-slate-100 leading-relaxed">{app.applicant.experience}</p>
                          </div>
                          
                          {app.applicant.skills && app.applicant.skills.length > 0 && (
                            <div className="mb-4">
                              <p className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-2">Skills</p>
                              <div className="flex flex-wrap gap-2">
                                {app.applicant.skills.map((skill: string, i: number) => (
                                  <span key={i} className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md font-medium border border-slate-200/60">
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          {app.applicant.resume && (
                             <div className="pt-2">
                               <a href={app.applicant.resume} download={`Resume_${app.applicant.name.replace(/\s+/g, '_')}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-800 bg-blue-50 px-3 py-1.5 rounded-md hover:bg-blue-100 transition-colors">
                                 <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                 </svg>
                                 Download Attached Resume
                               </a>
                             </div>
                          )}
                        </div>
                      )}

                      {app.coverLetter && (
                        <div className="mb-4 p-4 border-l-4 border-slate-300 bg-slate-50 rounded-r-lg">
                          <p className="text-xs uppercase font-bold tracking-wider text-slate-500 mb-2">Cover Letter</p>
                          <p className="text-slate-700 text-sm whitespace-pre-wrap">{app.coverLetter}</p>
                        </div>
                      )}
                      
                      <p className="text-xs text-slate-400">
                        Submitted: {new Date(app.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-semibold px-3 py-1 rounded capitalize ${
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

                  {app.status === 'pending' && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="bg-green-600 hover:bg-green-700"
                        onClick={() => handleStatusChange(app._id, 'accepted')}
                      >
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusChange(app._id, 'rejected')}
                      >
                        Reject
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
