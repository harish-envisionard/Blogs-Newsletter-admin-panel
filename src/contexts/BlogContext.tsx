import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { blogApi, type Blog, type CreateBlogRequest, type UpdateBlogRequest } from '@/services/blogApi';

type BlogContextType = {
  blogs: Blog[];
  loading: boolean;
  error: Error | null;
  createBlog: (payload: CreateBlogRequest | { data: CreateBlogRequest; file?: File }) => Promise<Blog | null>;
  updateBlog: (id: string, payload: UpdateBlogRequest | { data: UpdateBlogRequest; file?: File }) => Promise<Blog | null>;
  deleteBlog: (id: string) => Promise<boolean>;
  updateStatus: (id: string, status: 'approved' | 'rejected') => Promise<Blog | null>;
};

const BlogContext = createContext<BlogContextType | undefined>(undefined);

export const BlogProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const loadBlogs = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await blogApi.getBlogs();
        console.log("Fetched blogs:", data.data);
        setBlogs(data?.data);
      } catch (err: any) {
        // Fallback to empty list on failure
        setError(err instanceof Error ? err : new Error(String(err)));
        setBlogs([]);
      }
      finally {
        setLoading(false);
      }
    };
    loadBlogs();
  }, []);

  // Accept either CreateBlogRequest or { data: CreateBlogRequest; file?: File }
  const createBlog = async (payload: CreateBlogRequest | { data: CreateBlogRequest; file?: File }) => {
    try {
      // normalize payload
      const { data, file } = (typeof (payload as any).data !== 'undefined')
        ? (payload as { data: CreateBlogRequest; file?: File })
        : ({ data: payload as CreateBlogRequest, file: undefined } as { data: CreateBlogRequest; file?: File });

      const form = new FormData();
      form.append('title', data.title);
      form.append('content', data.content);
  if (data.category) form.append('category', data.category);
  if (data.summary) form.append('summary', data.summary);
      // send tags as repeated fields: tags[]
      // NOTE: Temporarily disabled per request — comment out tags for now
      // if (Array.isArray(data.tags)) {
      //   data.tags.forEach((t) => form.append('tags[]', t));
      // }
      // append file under `image` (server expects this key)
      if (file) {
        form.append('image', file);
      }

      const created = await blogApi.createBlog(form);
      setBlogs((prev) => [created, ...prev]);
      return created;
    } catch (err) {
      setError(err as Error);
      return null;
    }
  };

  // Accept either UpdateBlogRequest or { data: UpdateBlogRequest; file?: File }
  const updateBlog = async (id: string, payload: UpdateBlogRequest | { data: UpdateBlogRequest; file?: File }) => {
    try {
      const { data, file } = (typeof (payload as any).data !== 'undefined')
        ? (payload as { data: UpdateBlogRequest; file?: File })
        : ({ data: payload as UpdateBlogRequest, file: undefined } as { data: UpdateBlogRequest; file?: File });

      const form = new FormData();
  if (data.title) form.append('title', data.title);
  if (data.content) form.append('content', data.content);
  if ((data as any).category) form.append('category', (data as any).category);
  if ((data as any).summary) form.append('summary', (data as any).summary);
      // NOTE: Temporarily disabled per request — comment out tags for now
      // if (data.tags && Array.isArray(data.tags)) {
      //   data.tags.forEach((t) => form.append('tags[]', t));
      // }
      if (file) {
        form.append('image', file);
      }

      const updated = await blogApi.updateBlog(id, form);
      setBlogs((prev) => prev.map((b) => (b.id === id ? updated : b)));
      return updated;
    } catch (err) {
      setError(err as Error);
      return null;
    }
  };

  const deleteBlog = async (id: string) => {
    try {
      await blogApi.deleteBlog(id);
      setBlogs((prev) => prev.filter((b) => b.id !== id));
      return true;
    } catch (err) {
      setError(err as Error);
      return false;
    }
  };

  const updateStatus = async (id: string, status: 'approved' | 'rejected') => {
    try {
      const updated = await blogApi.updateBlogStatus(id, status);
      setBlogs((prev) => prev.map((b) => (b.id === id ? updated : b)));
      return updated;
    } catch (err) {
      setError(err as Error);
      return null;
    }
  };

  const value: BlogContextType = {
    blogs,
    loading,
    error,
    createBlog,
    updateBlog,
    deleteBlog,
    updateStatus,
  };

  return <BlogContext.Provider value={value}>{children}</BlogContext.Provider>;
};

export const useBlogs = () => {
  const context = useContext(BlogContext);
  if (!context) {
    throw new Error('useBlogs must be used within a BlogProvider');
  }
  return context;
};

export default BlogContext;
