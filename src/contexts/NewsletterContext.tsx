import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { newsletterApi, type Newsletter, type CreateNewsletterRequest, type UpdateNewsletterRequest } from '@/services/newsletterApi';

type NewsletterContextType = {
  newsletters: Newsletter[];
  isLoading: boolean;
  isCreating: boolean;
  isUpdating: boolean;
  isDeleting: boolean;
  error: Error | null;
  createNewsletter: (formData: FormData) => Promise<Newsletter | null>;
  updateNewsletter: (id: string, formData: FormData) => Promise<Newsletter | null>;
  deleteNewsletter: (id: string) => Promise<boolean>;
  updateNewsletterStatus: (id: string, status: 'approved' | 'rejected') => Promise<Newsletter | null>;
};

const NewsletterContext = createContext<NewsletterContextType | undefined>(undefined);

export const NewsletterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [newsletters, setNewsletters] = useState<Newsletter[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const loadNewsletters = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await newsletterApi.getNewsletters();
        console.log("Fetched newsletters:", data.data);
        setNewsletters(data?.data || []);
      } catch (err: any) {
        // Fallback to empty list on failure
        setError(err instanceof Error ? err : new Error(String(err)));
        setNewsletters([]);
      }
      finally {
        setIsLoading(false);
      }
    };
    loadNewsletters();
  }, []);

  const createNewsletter = async (formData: FormData) => {
    try {
      setIsCreating(true);
      setError(null);
      const created = await newsletterApi.createNewsletter(formData);
      setNewsletters((prev) => [created, ...prev]);
      return created;
    } catch (err) {
      setError(err as Error);
      return null;
    } finally {
      setIsCreating(false);
    }
  };

  const updateNewsletter = async (id: string, formData: FormData) => {
    try {
      setIsUpdating(true);
      setError(null);
      const updated = await newsletterApi.updateNewsletter(id, formData);
      setNewsletters((prev) => prev.map((n) => (n.id === id ? updated : n)));
      return updated;
    } catch (err) {
      setError(err as Error);
      return null;
    } finally {
      setIsUpdating(false);
    }
  };

  const deleteNewsletter = async (id: string) => {
    try {
      setIsDeleting(true);
      setError(null);
      await newsletterApi.deleteNewsletter(id);
      setNewsletters((prev) => prev.filter((n) => n.id !== id));
      return true;
    } catch (err) {
      setError(err as Error);
      return false;
    } finally {
      setIsDeleting(false);
    }
  };

  const updateNewsletterStatus = async (id: string, status: 'approved' | 'rejected') => {
    try {
      setIsUpdating(true);
      setError(null);
      const updated = await newsletterApi.updateNewsletterStatus(id, status);
      setNewsletters((prev) => prev.map((n) => (n.id === id ? updated : n)));
      return updated;
    } catch (err) {
      setError(err as Error);
      return null;
    } finally {
      setIsUpdating(false);
    }
  };

  const value: NewsletterContextType = {
    newsletters,
    isLoading,
    isCreating,
    isUpdating,
    isDeleting,
    error,
    createNewsletter,
    updateNewsletter,
    deleteNewsletter,
    updateNewsletterStatus,
  };

  return <NewsletterContext.Provider value={value}>{children}</NewsletterContext.Provider>;
};

export const useNewsletters = () => {
  const context = useContext(NewsletterContext);
  if (!context) {
    throw new Error('useNewsletters must be used within a NewsletterProvider');
  }
  return context;
};

export default NewsletterContext;