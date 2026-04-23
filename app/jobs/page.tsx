'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import Link from 'next/link';

interface Job {
  _id: string;
  title: string;
  description: string;
  category: string;
  hourlyRate: number;
  location: string;
  requiredSkills: string[];
  applicantsCount: number;
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchLocation, setSearchLocation] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  const categories = ['Mentorship & Guidance Roles', 'Advisory & Consulting Roles', 'Educational & Institutional Roles', 'Administrative & Coordination Roles', 'Social Impact & Governance Roles','Health & Wellness', 'Supervisor', 'other'];

  useEffect(() => {
    fetchJobs();
  }, [selectedCategory, searchLocation]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (selectedCategory) params.append('category', selectedCategory);
      if (searchLocation) params.append('location', searchLocation);

      const response = await fetch(`/api/jobs?${params}`);
      if (response.ok) {
        const data = await response.json();
        setJobs(data.jobs);
      }
    } catch (error) {
      console.error('Failed to fetch jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-12 text-center bg-white rounded-3xl p-10 shadow-sm border border-slate-100 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full blur-3xl -mr-20 -mt-20"></div>
          <div className="relative z-10">
            <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">Discover Opportunities</h1>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Find skilled work, earn what you're worth, and connect with people who need your expertise.
            </p>
          </div>
        </div>

        {/* Filters */}
        <Card className="mb-10 shadow-sm border-slate-200/60 rounded-xl overflow-hidden">
          <CardHeader>
            <CardTitle>Filter Jobs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-900 mb-2">
                  Category
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-900 mb-2">
                  Location
                </label>
                <Input
                  type="text"
                  placeholder="City or region..."
                  value={searchLocation}
                  onChange={(e) => setSearchLocation(e.target.value)}
                  className="w-full"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Jobs List */}
        {loading ? (
          <div className="text-center py-12">Loading jobs...</div>
        ) : jobs.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-slate-600">No jobs found matching your criteria</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobs.map((job) => (
              <Card key={job._id} className="group hover:shadow-xl transition-all duration-300 border-slate-200/60 flex flex-col overflow-hidden rounded-xl bg-white/70 backdrop-blur-sm hover:-translate-y-1">
                <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50/50">
                  <div className="flex justify-between items-start mb-2">
                    <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-700/10 max-w-[60%] truncate">
                      {job.category}
                    </span>
                    <span className="text-lg font-bold text-green-600">₹{job.hourlyRate}<span className="text-sm font-normal text-slate-500">/hr</span></span>
                  </div>
                  <CardTitle className="text-xl font-bold text-slate-900 line-clamp-1 group-hover:text-blue-600 transition-colors">{job.title}</CardTitle>
                  <CardDescription className="flex items-center text-sm mt-1">
                    <svg className="w-4 h-4 mr-1 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    {job.location}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-5 flex-grow flex flex-col">
                  <p className="text-slate-600 line-clamp-3 text-sm mb-4 flex-grow">{job.description}</p>

                  {job.requiredSkills.length > 0 && (
                    <div className="mb-5">
                      <div className="flex flex-wrap gap-1.5">
                        {job.requiredSkills.slice(0, 3).map((skill) => (
                          <span
                            key={skill}
                            className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded-md font-medium"
                          >
                            {skill}
                          </span>
                        ))}
                        {job.requiredSkills.length > 3 && (
                          <span className="text-xs bg-slate-100 text-slate-500 px-2 py-1 rounded-md font-medium">
                            +{job.requiredSkills.length - 3}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="mt-auto">
                    <div className="flex items-center justify-between text-xs text-slate-500 pb-4 border-b border-slate-100 mb-4">
                      <span>{job.applicantsCount} {job.applicantsCount === 1 ? 'Applicant' : 'Applicants'}</span>
                    </div>
                    
                    <Link href={`/jobs/${job._id}`} className="block w-full">
                      <Button className="w-full bg-slate-900 hover:bg-blue-600 text-white shadow-sm transition-colors duration-300">
                        View Details
                      </Button>
                    </Link>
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
