import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import BlogForm from '@/components/admin/BlogForm';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { blogApi, UpdateBlogRequest } from '@/services/blogApi';
import { useToast } from '@/hooks/use-toast';
import { useBlogs } from '@/contexts/BlogContext';

const EditBlog = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { blogs, updateBlog } = useBlogs();

  // Fetch blog data from API with fallback to context/blogs
  const { data: apiBlog, isLoading, error } = useQuery({
    queryKey: ['blog', id],
    queryFn: () => blogApi.getBlog(id!),
    enabled: !!id,
    retry: false,
  });

  // Resolve the raw blog (API may return envelope { data: {...} })
  const raw = apiBlog ?? blogs.find((b) => b.id === id);

  // Normalize API shape to the app's Blog shape expected by BlogForm
  const apiData = raw && ((raw as any).data ? (raw as any).data : raw);

  const normalizedBlog = apiData
    ? {
        id: apiData.id,
        title: apiData.title ?? apiData.name ?? '',
        content: apiData.content ?? apiData.body ?? '',
        // API may provide `image` instead of `coverImage`
        coverImage: apiData.coverImage ?? apiData.image ?? undefined,
        // Tags may be provided as `tags` array or a single `category` string
        tags: Array.isArray(apiData.tags)
          ? apiData.tags
          : apiData.tags
          ? [apiData.tags]
          : apiData.category
          ? [apiData.category]
          : [],
        status: apiData.status ?? 'pending',
        createdAt: apiData.createdAt ?? apiData.created_at ?? new Date().toISOString(),
        updatedAt: apiData.updatedAt ?? apiData.updated_at ?? new Date().toISOString(),
        author: apiData.author ?? apiData.by ?? undefined,
      }
    : undefined;

  const [submitting, setSubmitting] = React.useState(false);

  const handleSubmit = async (formData: FormData) => {
    setSubmitting(true);
    try {
      // Extract blog data from FormData
      const dataString = formData.get('data') as string;
      const file = formData.get('file') as File | null;
      
      if (!dataString) {
        throw new Error('Missing blog data');
      }
      
      const blogData = JSON.parse(dataString) as UpdateBlogRequest;
      
      // Prepare payload for context - use the original format expected by context
      const payload = file ? { data: blogData, file } : blogData;
      
      const updated = await updateBlog(id!, payload as any);
      if (updated) {
        queryClient.invalidateQueries({ queryKey: ['admin-blogs'] });
        queryClient.invalidateQueries({ queryKey: ['blog', id] });
        toast({ title: 'Blog Updated', description: 'Your blog has been updated successfully.' });
        navigate('/admin/blogs');
      } else {
        toast({ title: 'Update Failed', description: 'Failed to update blog. This is expected in demo mode.', variant: 'destructive' });
      }
    } catch (err) {
      console.error('Blog update failed:', err);
      toast({ title: 'Update Failed', description: 'Failed to update blog. This is expected in demo mode.', variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate('/admin/blogs');
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 bg-muted rounded animate-pulse"></div>
          <div>
            <div className="h-8 w-48 bg-muted rounded animate-pulse mb-2"></div>
            <div className="h-4 w-64 bg-muted rounded animate-pulse"></div>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="admin-card">
              <div className="animate-pulse space-y-4">
                <div className="h-4 bg-muted rounded w-1/4"></div>
                <div className="h-12 bg-muted rounded"></div>
                <div className="h-64 bg-muted rounded"></div>
              </div>
            </div>
          </div>
          <div className="space-y-6">
            <div className="admin-card">
              <div className="animate-pulse space-y-4">
                <div className="h-4 bg-muted rounded w-1/2"></div>
                <div className="h-32 bg-muted rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error && !normalizedBlog) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="admin-card">
          <div className="text-center py-12">
            <h2 className="admin-section-title mb-4">Blog Not Found</h2>
            <p className="admin-caption mb-6">
              The blog you're trying to edit could not be found.
            </p>
            <button
              onClick={() => navigate('/admin/blogs')}
              className="admin-btn-primary"
            >
              Back to Blogs
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!normalizedBlog) {
    return null;
  }

  return (
    <div>
      <div className="admin-header">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={handleCancel} className="flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Blogs
          </Button>
          <div>
            <h1 className="admin-title">Edit Blog</h1>
            <p className="admin-subtitle">Update your existing blog post</p>
          </div>
        </div>
      </div>

      <BlogForm
        mode="edit"
        blog={normalizedBlog as any}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        isLoading={submitting}
        hideHeader
      />
    </div>
  );
};

export default EditBlog;