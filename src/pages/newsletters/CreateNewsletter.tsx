import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useNewsletters } from '@/contexts/NewsletterContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import NewsletterForm from '@/components/admin/NewsletterForm';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

const CreateNewsletter: React.FC = () => {
  const navigate = useNavigate();
  const { createNewsletter, isCreating } = useNewsletters();

  const handleSubmit = async (formData: FormData) => {
    try {
      await createNewsletter(formData);
      toast.success('Newsletter created successfully!');
      navigate('/admin/newsletters');
    } catch (error) {
      console.error('Failed to create newsletter:', error);
      toast.error('Failed to create newsletter. Please try again.');
    }
  };

  const handleCancel = () => {
    navigate('/admin/newsletters');
  };

  return (
    <div className="admin-container">
      {/* Page header */}
      <div className="admin-header">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={handleCancel} className="flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Newsletters
          </Button>
          <div>
            <h1 className="admin-title">Create Newsletter</h1>
            <p className="admin-subtitle">Write and publish a new newsletter post</p>
          </div>
        </div>
      </div>

      <NewsletterForm
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        isSubmitting={isCreating}
        submitButtonText="Create Newsletter"
        hideHeader
      />
    </div>
  );
};

export default CreateNewsletter;