'use client';

import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import FeedbackCarousel from '@/components/FeedbackCarousel';

export default function Home() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user) {
      router.push(`/dashboard/${user.role}`);
    }
  }, [user, isLoading, router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-slate-50 to-green-50">
      {/* Hero Section */}
      <section className="py-24 px-4 relative overflow-hidden">
        {/* Dynamic decorative shapes */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-blue-400/10 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-green-400/10 blur-3xl"></div>
        
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-block mb-6 px-4 py-1.5 rounded-full bg-blue-100 text-blue-700 font-medium text-sm border border-blue-200 shadow-sm transition-transform hover:scale-105">
            ✨ Community-Driven Opportunity
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 mb-6 tracking-tight text-balance leading-tight">
            Connecting <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">Skills</span> with Purpose
          </h1>
          <p className="text-xl md:text-2xl text-slate-600 mb-10 text-balance max-w-3xl mx-auto leading-relaxed">
            Unite service providers with those seeking help, and mobilize volunteers for causes that truly matter.
          </p>
          
          {isLoading ? (
            <div className="animate-pulse flex justify-center space-x-4">
              <div className="h-12 w-32 bg-slate-200 rounded-full"></div>
            </div>
          ) : user ? (
            <Link href={`/dashboard/${user.role}`}>
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700 px-8 py-6 rounded-full text-lg shadow-lg hover:shadow-xl transition-all hover:-translate-y-1">
                Go to Dashboard
              </Button>
            </Link>
          ) : (
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link href="/register">
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700 px-8 py-6 rounded-full text-lg shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 w-full sm:w-auto">
                  Get Started Free
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="px-8 py-6 rounded-full text-lg border-2 hover:bg-slate-50 transition-all w-full sm:w-auto">
                  Sign In
                </Button>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-slate-900 mb-12">
            How It Works
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Worker Card */}
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="text-xl">For Workers & Volunteers</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-slate-600">
                  Find skilled work opportunities and volunteer in causes you care about
                </p>
                <ul className="space-y-2 text-slate-600">
                  <li className="flex items-start">
                    <span className="mr-2">✓</span> Browse job listings
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">✓</span> Find volunteer campaigns
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">✓</span> Track applications
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">✓</span> Earn money or help causes
                  </li>
                </ul>
                <Link href="/jobs">
                  <Button className="w-full bg-blue-600 hover:bg-blue-700">
                    Browse Jobs
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Provider Card */}
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="text-xl">For Service Providers</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-slate-600">
                  Post jobs and find skilled workers to help with your projects
                </p>
                <ul className="space-y-2 text-slate-600">
                  <li className="flex items-start">
                    <span className="mr-2">✓</span> Post job listings
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">✓</span> Review applicants
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">✓</span> Manage applications
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">✓</span> Find reliable workers
                  </li>
                </ul>
                <Link href="/register">
                  <Button className="w-full bg-blue-600 hover:bg-blue-700">
                    Sign Up as Provider
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Organizer Card */}
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="text-xl">For Organizations</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-slate-600">
                  Organize volunteer campaigns and recruit volunteers for your cause
                </p>
                <ul className="space-y-2 text-slate-600">
                  <li className="flex items-start">
                    <span className="mr-2">✓</span> Create campaigns
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">✓</span> Recruit volunteers
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">✓</span> Track participation
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">✓</span> Manage campaigns
                  </li>
                </ul>
                <Link href="/campaigns">
                  <Button className="w-full bg-green-600 hover:bg-green-700">
                    View Campaigns
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-slate-900 mb-8">
            Ready to Get Started?
          </h2>
          {!user && (
            <div className="flex gap-4 justify-center">
              <Link href="/register">
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700 px-8">
                  Create Account
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="px-8">
                  Sign In
                </Button>
              </Link>
            </div>
          )}
        </div>
      </section>
      {/* Feedback Section */}
      <FeedbackCarousel />
    </div>
  );
}
