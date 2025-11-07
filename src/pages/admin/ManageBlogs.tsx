import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, TableIcon, Grid3X3 } from 'lucide-react';
import BlogTable from '@/components/admin/BlogTable';
import BlogGrid from '@/components/admin/BlogGrid';
import { blogApi, Blog, UpdateBlogRequest } from '@/services/blogApi';
import { useBlogs } from '@/contexts/BlogContext';
import { useToast } from '@/hooks/use-toast';

const ManageBlogs = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  
  // Get initial status filter from URL params
  const initialStatus = searchParams.get('status') || 'all';

  // Use blogs from BlogContext
  const { blogs = [], loading: isLoading, error, deleteBlog, updateStatus } = useBlogs() as any;

  // We'll use context functions for delete and updateStatus

  const handleEdit = (blog: Blog) => {
    navigate(`/admin/blogs/edit/${blog.id}`);
  };

  const handleDelete = async (blogId: string) => {
    try {
      const ok = await deleteBlog(blogId);
      if (ok) {
        toast({ title: 'Blog Deleted', description: 'The blog has been successfully deleted.' });
      } else {
        toast({ title: 'Delete Failed', description: 'Failed to delete the blog. Please try again.', variant: 'destructive' });
      }
    } catch (err) {
      console.error('Delete error:', err);
      toast({ title: 'Delete Failed', description: 'Failed to delete the blog. Please try again.', variant: 'destructive' });
    }
  };

  const handleUpdateStatus = async (blogId: string, status: 'approved' | 'rejected') => {
    try {
      const updated = await updateStatus(blogId, status);
      if (updated) {
        toast({ title: 'Status Updated', description: `Blog has been ${status}.` });
      } else {
        toast({ title: 'Update Failed', description: 'Failed to update blog status. Please try again.', variant: 'destructive' });
      }
    } catch (err) {
      console.error('Status update error:', err);
      toast({ title: 'Update Failed', description: 'Failed to update blog status. Please try again.', variant: 'destructive' });
    }
  };

  // Show error state if API fails and no fallback data
  if (error && !blogs?.length) {
    return (
      <div className="admin-container">
        <div className="admin-header">
          <div>
            <h1 className="admin-title">Blog Management</h1>
            <p className="admin-subtitle">Error loading blogs</p>
          </div>
          <Button 
            onClick={() => navigate('/admin/blogs/create')}
            className="admin-button-primary"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Blog
          </Button>
        </div>
        
        <Card className="admin-card">
          <CardContent className="text-center py-12">
            <p className="text-destructive mb-4">
              Failed to load blogs. This might be because the backend API is not available.
            </p>
            <p className="text-muted-foreground mb-6">
              In a production environment, this would connect to your backend API endpoints.
            </p>
            <Button 
              onClick={() => window.location.reload()}
              variant="outline"
            >
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Calculate statistics
  const totalBlogs = blogs?.length || 0;
  const approvedBlogs = blogs?.filter(b => b.status === 'approved').length || 0;
  const pendingBlogs = blogs?.filter(b => b.status === 'pending').length || 0;
  const rejectedBlogs = blogs?.filter(b => b.status === 'rejected').length || 0;

  return (
    <div className="admin-container">
      {/* Header */}
      <div className="admin-header">
        <div>
          <h1 className="admin-title">Blog Management</h1>
          <p className="admin-subtitle">
            Create, edit, and manage blogs for your audience
            {error && (
              <span className="text-yellow-600 ml-2">
                (Using demo data - API not connected)
              </span>
            )}
          </p>
        </div>
        <Button onClick={() => navigate('/admin/blogs/create')} className="admin-button-primary">
          <Plus className="w-4 h-4 mr-2" />
          Create Blog
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Blogs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalBlogs}</div>
            <p className="text-xs text-muted-foreground">
              All blogs in the system
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{approvedBlogs}</div>
            <p className="text-xs text-muted-foreground">
              Published blogs
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{pendingBlogs}</div>
            <p className="text-xs text-muted-foreground">
              Awaiting approval
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rejected</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{rejectedBlogs}</div>
            <p className="text-xs text-muted-foreground">
              Rejected blogs
            </p>
          </CardContent>
        </Card>
      </div>

      {/* View Toggle and Content */}
      <Tabs defaultValue="table" className="space-y-4">
        <div className="flex items-center justify-between">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="table" className="flex items-center gap-2">
              <TableIcon className="w-4 h-4" />
              Table View
            </TabsTrigger>
            <TabsTrigger value="grid" className="flex items-center gap-2">
              <Grid3X3 className="w-4 h-4" />
              Grid View
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="table" className="space-y-4">
          <BlogTable
            blogs={blogs}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onUpdateStatus={handleUpdateStatus}
            isLoading={isLoading}
          />
        </TabsContent>

        <TabsContent value="grid" className="space-y-4">
          <BlogGrid
            blogs={blogs}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onUpdateStatus={handleUpdateStatus}
            isLoading={isLoading}
          />
        </TabsContent>
      </Tabs>

      {/* Development Notice */}
      {error && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-yellow-600">Development Mode</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">
              This admin panel is currently using mock data. In production, it will connect to your backend API endpoints:
            </p>
            <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
              <li>GET /api/admin/blogs - List all blogs</li>
              <li>POST /api/admin/blogs - Create new blog</li>
              <li>PATCH /api/admin/blogs/:id - Update blog</li>
              <li>DELETE /api/admin/blogs/:id - Delete blog</li>
              <li>PATCH /api/admin/blogs/:id/status - Update blog status</li>
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ManageBlogs;