import { useAuth } from '@/context/AuthContext';

export async function apiCall(
  endpoint: string,
  options: RequestInit = {}
) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(endpoint, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'API request failed');
  }

  return response.json();
}

export async function fetchJobs(filters?: { category?: string; location?: string }) {
  const params = new URLSearchParams();
  if (filters?.category) params.append('category', filters.category);
  if (filters?.location) params.append('location', filters.location);
  return apiCall(`/api/jobs?${params}`);
}

export async function fetchJobById(id: string) {
  return apiCall(`/api/jobs/${id}`);
}

export async function createJob(jobData: any) {
  return apiCall('/api/jobs', {
    method: 'POST',
    body: JSON.stringify(jobData),
  });
}

export async function updateJob(id: string, jobData: any) {
  return apiCall(`/api/jobs/${id}`, {
    method: 'PUT',
    body: JSON.stringify(jobData),
  });
}

export async function deleteJob(id: string) {
  return apiCall(`/api/jobs/${id}`, {
    method: 'DELETE',
  });
}

export async function applyForJob(jobId: string, coverLetter?: string) {
  return apiCall(`/api/jobs/${jobId}/apply`, {
    method: 'POST',
    body: JSON.stringify({ coverLetter }),
  });
}

export async function fetchCampaigns(filters?: { cause?: string; status?: string }) {
  const params = new URLSearchParams();
  if (filters?.cause) params.append('cause', filters.cause);
  if (filters?.status) params.append('status', filters.status);
  return apiCall(`/api/campaigns?${params}`);
}

export async function fetchCampaignById(id: string) {
  return apiCall(`/api/campaigns/${id}`);
}

export async function createCampaign(campaignData: any) {
  return apiCall('/api/campaigns', {
    method: 'POST',
    body: JSON.stringify(campaignData),
  });
}

export async function updateCampaign(id: string, campaignData: any) {
  return apiCall(`/api/campaigns/${id}`, {
    method: 'PUT',
    body: JSON.stringify(campaignData),
  });
}

export async function deleteCampaign(id: string) {
  return apiCall(`/api/campaigns/${id}`, {
    method: 'DELETE',
  });
}

export async function volunteerForCampaign(campaignId: string, message?: string) {
  return apiCall(`/api/campaigns/${campaignId}/volunteer`, {
    method: 'POST',
    body: JSON.stringify({ message }),
  });
}

export async function fetchApplications() {
  return apiCall('/api/applications');
}

export async function updateApplicationStatus(id: string, status: 'accepted' | 'rejected') {
  return apiCall(`/api/applications/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ status }),
  });
}

export async function fetchVolunteers() {
  return apiCall('/api/volunteers');
}
