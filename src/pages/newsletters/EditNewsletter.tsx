import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useNewsletters } from '@/contexts/NewsletterContext';
import { Newsletter } from '@/services/newsletterApi';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import NewsletterForm from '@/components/admin/NewsletterForm';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const EditNewsletter: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { newsletters, updateNewsletter, isUpdating } = useNewsletters();
  const [newsletter, setNewsletter] = useState<Newsletter | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (newsletters && id) {
      const foundNewsletter = newsletters.find((n) => n.id === id);
      if (foundNewsletter) {
        setNewsletter(foundNewsletter);
      } else {
        toast.error('Newsletter not found');
        navigate('/admin/newsletters');
      }
      setIsLoading(false);
    }
  }, [newsletters, id, navigate]);

  const handleSubmit = async (formData: FormData) => {
    if (!newsletter) return;

    try {
      await updateNewsletter(newsletter.id, formData);
      toast.success('Newsletter updated successfully!');
      navigate('/admin/newsletters');
    } catch (error) {
      console.error('Failed to update newsletter:', error);
      toast.error('Failed to update newsletter. Please try again.');
    }
  };

  const handleCancel = () => {
    navigate('/admin/newsletters');
  };

  if (isLoading) {
    return (
      <div className="admin-container">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin" />
          <span className="ml-2">Loading newsletter...</span>
        </div>
      </div>
    );
  }

  if (!newsletter) {
    return (
      <div className="admin-container">
        <div className="text-center py-12">
          <p className="admin-body text-muted-foreground mb-4">Newsletter not found</p>
          <Button onClick={() => navigate('/admin/newsletters')} variant="outline">
            Back to Newsletters
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-container">
      {/* Header */}
      <div className="admin-header">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={handleCancel}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Newsletters
          </Button>
          <div>
            <h1 className="admin-title">Edit Newsletter</h1>
            <p className="admin-subtitle">
              Update newsletter information
            </p>
          </div>
        </div>
      </div>

      {/* Page header */}
      <div className="admin-header">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={handleCancel} className="flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Newsletters
          </Button>
          <div>
            <h1 className="admin-title">Edit Newsletter</h1>
            <p className="admin-subtitle">Update newsletter information</p>
          </div>
        </div>
      </div>

      <NewsletterForm
        newsletter={newsletter}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        isSubmitting={isUpdating}
        submitButtonText="Update Newsletter"
        hideHeader
      />
    </div>
  );
};

export default EditNewsletter;