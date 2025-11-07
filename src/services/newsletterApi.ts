// Newsletter API service layer for admin operations
// This will connect to your backend APIs as specified

export interface Newsletter {
  id: string;
  title: string;
  content: string;
  status: 'pending' | 'approved' | 'rejected';
  category?: string;
  summary?: string;
  image?: string;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateNewsletterRequest {
  title: string;
  content: string;
  category?: string;
  summary?: string;
  image?: string;
  tags?: string[];
}

export interface UpdateNewsletterRequest {
  title?: string;
  content?: string;
  category?: string;
  summary?: string;
  image?: string;
  tags?: string[];
}

const API_BASE = import.meta.env.VITE_API_BASE_URL;

// Helper function to get auth token
const getAuthToken = () => {
  return localStorage.getItem('admin_token');
};

// Helper function for API requests
const apiRequest = async (url: string, options: RequestInit = {}) => {
  const token = getAuthToken();

  // If body is FormData, do not set Content-Type header — the browser will set the correct boundary.
  const isFormData = options.body instanceof FormData;

  const headers: Record<string, string> = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers as Record<string, string> | undefined),
  } as Record<string, string>;

  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.status} ${response.statusText}`);
  }

  // Try JSON parse but tolerate empty responses
  const text = await response.text();
  try {
    return text ? JSON.parse(text) : null;
  } catch (err) {
    return text;
  }
};

// Newsletter API functions
export const newsletterApi = {
  // GET /newsletters → list newsletters
  getNewsletters: async () => {
    return apiRequest('/newsletters');
  },

  // POST /newsletters → create new newsletter
  // Accept either a JSON-compatible CreateNewsletterRequest or FormData (for file uploads)
  createNewsletter: async (data: CreateNewsletterRequest | FormData): Promise<Newsletter> => {
    const body = data instanceof FormData ? data : JSON.stringify(data);
    return apiRequest('/newsletters', {
      method: 'POST',
      body,
    });
  },

  // GET /newsletters/:id → get single newsletter
  getNewsletter: async (id: string): Promise<Newsletter> => {
    return apiRequest(`/newsletters/${id}`);
  },

  // PATCH /newsletters/:id → update existing newsletter
  // Accept either a JSON-compatible UpdateNewsletterRequest or FormData (for file uploads)
  updateNewsletter: async (id: string, data: UpdateNewsletterRequest | FormData): Promise<Newsletter> => {
    const body = data instanceof FormData ? data : JSON.stringify(data);
    return apiRequest(`/newsletters/${id}`, {
      method: 'PATCH',
      body,
    });
  },

  // DELETE /newsletters/:id → delete newsletter
  deleteNewsletter: async (id: string): Promise<void> => {
    return apiRequest(`/newsletters/${id}`, {
      method: 'DELETE',
    });
  },

  // PATCH /newsletters/:id/status → approve/reject newsletter
  updateNewsletterStatus: async (id: string, status: 'approved' | 'rejected'): Promise<Newsletter> => {
    return apiRequest(`/newsletters/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },
};