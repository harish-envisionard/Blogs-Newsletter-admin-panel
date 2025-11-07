import React, { useState } from 'react';
import { useNewsletters } from '@/contexts/NewsletterContext';
import { Newsletter } from '@/services/newsletterApi';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import NewsletterTable from '@/components/admin/NewsletterTable';
import NewsletterGrid from '@/components/admin/NewsletterGrid';
import { Plus, TableIcon, Grid3X3 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ManageNewsletters: React.FC = () => {
  const navigate = useNavigate();
  const { 
    newsletters, 
    isLoading, 
    deleteNewsletter, 
    updateNewsletterStatus,
    isDeleting,
    isUpdating
  } = useNewsletters();
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  const handleEdit = (newsletter: Newsletter) => {
    navigate(`/admin/newsletters/edit/${newsletter.id}`);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteNewsletter(id);
    } catch (error) {
      console.error('Failed to delete newsletter:', error);
    }
  };

  const handleUpdateStatus = async (id: string, status: 'approved' | 'rejected') => {
    try {
      await updateNewsletterStatus(id, status);
    } catch (error) {
      console.error('Failed to update newsletter status:', error);
    }
  };

  const handleCreateNewsletter = () => {
    navigate('/admin/newsletters/create');
  };

  // Calculate statistics
  const totalNewsletters = newsletters?.length || 0;
  const approvedNewsletters = newsletters?.filter(n => n.status === 'approved').length || 0;
  const pendingNewsletters = newsletters?.filter(n => n.status === 'pending').length || 0;
  const rejectedNewsletters = newsletters?.filter(n => n.status === 'rejected').length || 0;

  return (
    <div className="admin-container">
      {/* Header */}
      <div className="admin-header">
        <div>
          <h1 className="admin-title">Newsletter Management</h1>
          <p className="admin-subtitle">
            Create, edit, and manage newsletters for your audience
          </p>
        </div>
        <Button onClick={handleCreateNewsletter} className="admin-button-primary">
          <Plus className="w-4 h-4 mr-2" />
          Create Newsletter
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Newsletters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalNewsletters}</div>
            <p className="text-xs text-muted-foreground">
              All newsletters in the system
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{approvedNewsletters}</div>
            <p className="text-xs text-muted-foreground">
              Published newsletters
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{pendingNewsletters}</div>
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
            <div className="text-2xl font-bold text-red-600">{rejectedNewsletters}</div>
            <p className="text-xs text-muted-foreground">
              Rejected newsletters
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
          <NewsletterTable
            newsletters={newsletters || []}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onUpdateStatus={handleUpdateStatus}
            isLoading={isLoading}
            isDeleting={isDeleting}
            isUpdating={isUpdating}
          />
        </TabsContent>

        <TabsContent value="grid" className="space-y-4">
          <NewsletterGrid
            newsletters={newsletters || []}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onUpdateStatus={handleUpdateStatus}
            isLoading={isLoading}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ManageNewsletters;