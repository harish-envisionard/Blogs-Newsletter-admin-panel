import React from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import BlogForm from '@/components/admin/BlogForm';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { CreateBlogRequest } from '@/services/blogApi';
import { useBlogs } from '@/contexts/BlogContext';
import { useToast } from '@/hooks/use-toast';

const CreateBlog = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { createBlog } = useBlogs();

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
      
      const blogData = JSON.parse(dataString) as CreateBlogRequest;
      
      // Prepare payload for context - use the original format expected by context
      const payload = file ? { data: blogData, file } : blogData;
      
      const created = await createBlog(payload as any);
      if (created) {
        toast({ title: 'Blog Created', description: 'Your new blog has been created successfully.' });
        navigate('/admin/blogs');
      } else {
        toast({ title: 'Creation Failed', description: 'Failed to create blog. This is expected in demo mode.', variant: 'destructive' });
      }
    } catch (err) {
      console.error('Blog creation failed:', err);
      toast({ title: 'Creation Failed', description: 'Failed to create blog. This is expected in demo mode.', variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate('/admin/blogs');
  };

  return (
    <div>
      <div className="admin-header">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={handleCancel} className="flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Blogs
          </Button>
          <div>
            <h1 className="admin-title">Create New Blog</h1>
            <p className="admin-subtitle">Write and publish a new blog post</p>
          </div>
        </div>
      </div>

      <BlogForm
        mode="create"
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        isLoading={submitting}
        hideHeader
      />
    </div>
  );
};

export default CreateBlog;