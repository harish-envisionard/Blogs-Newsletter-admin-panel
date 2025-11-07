import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, ArrowRight, Database, Users, FileText, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="admin-gradient absolute inset-0 opacity-10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 admin-gradient rounded-2xl mb-8">
              <Shield className="w-10 h-10 text-white" />
            </div>
            
            <h1 className="admin-title mb-6">
              Blog Management System
            </h1>
            
            <p className="max-w-2xl mx-auto admin-body text-secondary-text mb-8">
              A powerful and intuitive admin panel for managing your blog content. 
              Create, edit, approve, and organize your blog posts with ease.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                onClick={() => navigate('/admin/login')}
                className="admin-btn-primary"
              >
                Access Admin Panel
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
              
              <Button
                onClick={() => navigate('/admin/dashboard')}
                className="admin-btn-primary"
              >
                <Shield className="w-4 h-4 mr-2" />
                Dashboard
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h2 className="admin-section-title mb-4">Powerful Blog Management</h2>
          <p className="admin-caption max-w-2xl mx-auto">
            Everything you need to manage your blog content efficiently and effectively
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <Card className="admin-card">
            <CardHeader>
              <div className="w-12 h-12 admin-gradient rounded-xl flex items-center justify-center mb-4">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <CardTitle className="admin-section-title">Content Management</CardTitle>
              <CardDescription>
                Create, edit, and organize blog posts with a powerful editor and tagging system.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 admin-caption">
                <li>• Rich text editing</li>
                <li>• Image upload support</li>
                <li>• Tag management</li>
                <li>• Draft saving</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="admin-card">
            <CardHeader>
              <div className="w-12 h-12 admin-gradient rounded-xl flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-white" />
              </div>
              <CardTitle className="admin-section-title">Approval Workflow</CardTitle>
              <CardDescription>
                Review and approve content before it goes live with status management.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 admin-caption">
                <li>• Pending review queue</li>
                <li>• Approve/reject actions</li>
                <li>• Status tracking</li>
                <li>• Bulk operations</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="admin-card">
            <CardHeader>
              <div className="w-12 h-12 admin-gradient rounded-xl flex items-center justify-center mb-4">
                <Database className="w-6 h-6 text-white" />
              </div>
              <CardTitle className="admin-section-title">API Integration</CardTitle>
              <CardDescription>
                Full CRUD operations with RESTful API endpoints for seamless integration.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 admin-caption">
                <li>• REST API endpoints</li>
                <li>• Real-time updates</li>
                <li>• Data validation</li>
                <li>• Error handling</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* API Endpoints Section */}
      <div className="bg-muted/30 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="admin-section-title mb-4">API Endpoints</h2>
            <p className="admin-caption">
              Ready-to-use API endpoints for your backend integration
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="admin-card">
              <CardHeader>
                <CardTitle className="admin-section-title">Blog Operations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 font-mono text-sm">
                  <div className="flex items-center gap-2">
                    <span className="status-success px-2 py-1 rounded text-xs">GET</span>
                    <span>/api/admin/blogs</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">POST</span>
                    <span>/api/admin/blogs</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="status-warning px-2 py-1 rounded text-xs">PATCH</span>
                    <span>/api/admin/blogs/:id</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="status-rejected px-2 py-1 rounded text-xs">DELETE</span>
                    <span>/api/admin/blogs/:id</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="admin-card">
              <CardHeader>
                <CardTitle className="admin-section-title">Status Management</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 font-mono text-sm">
                  <div className="flex items-center gap-2">
                    <span className="status-warning px-2 py-1 rounded text-xs">PATCH</span>
                    <span>/api/admin/blogs/:id/status</span>
                  </div>
                  <div className="mt-4 admin-caption">
                    <p>Status values:</p>
                    <ul className="list-disc list-inside mt-2 space-y-1">
                      <li>pending - Awaiting review</li>
                      <li>approved - Published on website</li>
                      <li>rejected - Hidden from public</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Card className="admin-card text-center">
          <CardContent className="py-12">
            <div className="inline-flex items-center justify-center w-16 h-16 admin-gradient rounded-2xl mb-6">
              <Lock className="w-8 h-8 text-white" />
            </div>
            
            <h2 className="admin-section-title mb-4">
              Ready to Get Started?
            </h2>
            
            <p className="admin-caption mb-8 max-w-2xl mx-auto">
              Access the admin panel to start managing your blog content. 
              Use the demo credentials to explore all features.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                onClick={() => navigate('/admin/login')}
                className="admin-btn-primary"
              >
                <Shield className="w-4 h-4 mr-2" />
                Sign In to Admin Panel
              </Button>
            </div>
            
            <div className="mt-8 p-4 bg-muted rounded-lg max-w-md mx-auto">
              <p className="text-xs text-muted-foreground mb-2">Demo Credentials:</p>
              <p className="text-sm font-mono">Email: admin@example.com</p>
              <p className="text-sm font-mono">Password: admin123</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Index;
