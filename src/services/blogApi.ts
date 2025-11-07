// Blog API service layer for admin operations
// This will connect to your backend APIs as specified

export interface Blog {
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
  author?: string;
}

export interface CreateBlogRequest {
  title: string;
  content: string;
  category?: string;
  summary?: string;
  image?: string;
  tags?: string[];
}

export interface UpdateBlogRequest {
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

// Blog API functions
export const blogApi = {
  // GET /api/admin/blogs → list blogs
  getBlogs: async () => {
    return apiRequest('/blogs');
  },

  // POST /api/admin/blogs → create new blog
  // Accept either a JSON-compatible CreateBlogRequest or FormData (for file uploads)
  createBlog: async (data: CreateBlogRequest | FormData): Promise<Blog> => {
    const body = data instanceof FormData ? data : JSON.stringify(data);
    return apiRequest('/blogs', {
      method: 'POST',
      body,
    });
  },

  // GET /api/admin/blogs/:id → get single blog
  getBlog: async (id: string): Promise<Blog> => {
    return apiRequest(`/blogs/${id}`);
  },

  // PATCH /api/admin/blogs/:id → update existing blog
  // Accept either a JSON-compatible UpdateBlogRequest or FormData (for file uploads)
  updateBlog: async (id: string, data: UpdateBlogRequest | FormData): Promise<Blog> => {
    const body = data instanceof FormData ? data : JSON.stringify(data);
    return apiRequest(`/blogs/${id}`, {
      method: 'PATCH',
      body,
    });
  },

  // DELETE /api/admin/blogs/:id → delete blog
  deleteBlog: async (id: string): Promise<void> => {
    return apiRequest(`/blogs/${id}`, {
      method: 'DELETE',
    });
  },

  // PATCH /api/admin/blogs/:id/status → approve/reject blog
  updateBlogStatus: async (id: string, status: 'approved' | 'rejected'): Promise<Blog> => {
    return apiRequest(`/blogs/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },
};
