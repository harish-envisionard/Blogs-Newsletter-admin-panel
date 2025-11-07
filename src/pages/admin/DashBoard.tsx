import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  FileText, 
  CheckCircle, 
  Clock, 
  XCircle, 
  Plus,
  TrendingUp,
  Users,
  Eye
} from 'lucide-react';
import { useBlogs } from '@/contexts/BlogContext';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';

const Dashboard = () => {
  const navigate = useNavigate();
  const { blogs, loading } = useBlogs();

  const stats = {
    total: blogs.length,
    approved: blogs.filter((blog) => blog.status === "approved").length,
    pending: blogs.filter((blog) => blog.status === "pending").length,
    rejected: blogs.filter((blog) => blog.status === "rejected").length,
  };

  const recentBlogs = (blogs || [])
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: 'status-pending',
      approved: 'status-success',
      rejected: 'status-rejected'
    };
    
    return (
      <Badge className={variants[status as keyof typeof variants]} variant="secondary">
        {status && status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="admin-title">Dashboard</div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="admin-card">
              <CardContent className="p-6">
                <div className="animate-pulse">
                  <div className="h-4 bg-muted rounded w-1/2 mb-2"></div>
                  <div className="h-8 bg-muted rounded w-1/3"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="admin-title">Dashboard</h1>
          <p className="admin-caption">Overview of your blog management system</p>
        </div>
        <Button 
          onClick={() => navigate('/admin/blogs/create')}
          className="admin-btn-primary"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Blog
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="admin-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="admin-caption">Total Blogs</p>
                <p className="text-3xl font-bold text-foreground">{stats.total}</p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                <FileText className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="admin-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="admin-caption">Approved</p>
                <p className="text-3xl font-bold text-status-success-foreground">{stats.approved}</p>
              </div>
              <div className="w-12 h-12 bg-status-success rounded-xl flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-status-success-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="admin-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="admin-caption">Pending</p>
                <p className="text-3xl font-bold text-status-warning-foreground">{stats.pending}</p>
              </div>
              <div className="w-12 h-12 bg-status-warning rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-status-warning-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="admin-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="admin-caption">Rejected</p>
                <p className="text-3xl font-bold text-status-error">{stats.rejected}</p>
              </div>
              <div className="w-12 h-12 bg-status-error/10 rounded-xl flex items-center justify-center">
                <XCircle className="w-6 h-6 text-status-error" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Blogs */}
        <Card className="admin-card">
          <CardHeader>
            <CardTitle className="admin-section-title flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Recent Blogs
            </CardTitle>
            <CardDescription>
              Latest blog posts in your system
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentBlogs.length === 0 ? (
                <div className="text-center py-8">
                  <p className="admin-caption">No blogs found</p>
                  <Button 
                    onClick={() => navigate('/admin/blogs/create')}
                    className="mt-4 justify-start admin-btn-primary"
                  >
                    Create your first blog
                  </Button>
                </div>
              ) : (
                recentBlogs.map((blog) => (
                  <div 
                    key={blog.id}
                    className="flex items-start gap-3 p-3 rounded-lg border border-border hover:bg-muted/30 transition-colors cursor-pointer"
                    onClick={() => navigate('/admin/blogs')}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-sm truncate">{blog.title}</h4>
                        {getStatusBadge(blog.status)}
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">
                        {format(new Date(blog.createdAt), 'MMM dd, yyyy')}
                      </p>
                      <div className="flex flex-col gap-1">
                        {blog.category && (
                          <Badge variant="outline" className="text-xs text-muted-foreground">
                            {blog.category}
                          </Badge>
                        )}
                        {blog.summary && (
                          <p className="text-xs text-muted-foreground truncate">{blog.summary}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
            {recentBlogs.length > 0 && (
              <div className="pt-4 border-t border-border">
                <Button 
                  variant="outline" 
                  onClick={() => navigate('/admin/blogs')}
                  className="w-full"
                >
                  View All Blogs
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="admin-card">
          <CardHeader>
            <CardTitle className="admin-section-title">Quick Actions</CardTitle>
            <CardDescription>
              Common administrative tasks
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Button 
                onClick={() => navigate('/admin/blogs/create')}
                className="w-full justify-start admin-btn-primary"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create New Blog
              </Button>
              
              <Button 
                onClick={() => navigate('/admin/blogs')}
                className="w-full justify-start admin-btn-primary"
              >
                <FileText className="w-4 h-4 mr-2" />
                Manage All Blogs
              </Button>
              
              <Button 
                onClick={() => navigate('/admin/blogs?status=pending')}
                className="w-full justify-start admin-btn-primary"
              >
                <Clock className="w-4 h-4 mr-2" />
                Review Pending Blogs
                {stats.pending > 0 && (
                  <Badge className="ml-auto status-warning">
                    {stats.pending}
                  </Badge>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* System Status */}
      <Card className="admin-card">
        <CardHeader>
          <CardTitle className="admin-section-title flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            System Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{((stats.approved / stats.total) * 100).toFixed(0)}%</div>
              <div className="admin-caption">Approval Rate</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-status-warning-foreground">{stats.pending}</div>
              <div className="admin-caption">Needs Review</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-foreground">{stats.total}</div>
              <div className="admin-caption">Total Content</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;