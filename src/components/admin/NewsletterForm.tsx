import React, { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import './quill-custom.css';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { X, Image, Save, ArrowLeft, Sparkles } from 'lucide-react';
import { Newsletter, CreateNewsletterRequest, UpdateNewsletterRequest } from '@/services/newsletterApi';

interface NewsletterFormProps {
  newsletter?: Newsletter; // For editing existing newsletter
  // onSubmit now always receives FormData for consistent backend handling
  onSubmit: (payload: FormData) => Promise<void>;
  onCancel: () => void;
  isSubmitting?: boolean;
  submitButtonText?: string;
  hideHeader?: boolean;
}

interface FormValues {
  title: string;
  content: string;
  image: string;
}

const NewsletterForm: React.FC<NewsletterFormProps> = ({ 
  newsletter, 
  onSubmit, 
  onCancel, 
  isSubmitting = false,
  submitButtonText = 'Save Newsletter',
  hideHeader = false,
}) => {
  const { toast } = useToast();

  // react-hook-form
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = useForm<FormValues>({
    defaultValues: {
      title: '',
      content: '',
      image: ''
    }
  });

  // refs + local state for file handling
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | undefined>(undefined);

  // category, summary, and tags
  const [category, setCategory] = useState<string>(newsletter?.category || '');
  const [summary, setSummary] = useState<string>(newsletter?.summary || '');
  const [tags, setTags] = useState<string>(
    newsletter && (newsletter as any).tags
      ? Array.isArray((newsletter as any).tags)
        ? (newsletter as any).tags.join(',')
        : (newsletter as any).tags
      : ''
  );
  const [imagePrompt, setImagePrompt] = useState<string>('');
  const [quillContent, setQuillContent] = useState<string>('');
  const initializedRef = useRef<boolean>(false);

  // watchers
  const content = watch('content');
  const title = watch('title');

  // set form values when editing (only initialize once)
  useEffect(() => {
    if (newsletter && !initializedRef.current) {
      setValue('title', newsletter.title || '');
      setValue('content', newsletter.content || '');
      setValue('image', newsletter.image || '');
      setQuillContent(newsletter.content || '');
      setPreviewUrl(newsletter.image || undefined);
      setCategory(newsletter.category || '');
      setSummary(newsletter.summary || '');
      const incomingTags = (newsletter as any).tags
        ? Array.isArray((newsletter as any).tags)
          ? (newsletter as any).tags.join(',')
          : (newsletter as any).tags
        : '';
      setTags(incomingTags || '');
      initializedRef.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [newsletter]);

  // cleanup preview blob URLs
  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFile = (file?: File | null) => {
    if (!file) {
      setSelectedFile(null);
      setPreviewUrl(undefined);
      setValue('image', '');
      return;
    }

    setSelectedFile(file);
    const objUrl = URL.createObjectURL(file);
    setPreviewUrl(objUrl);
    setValue('image', objUrl);
  };

  const onDropFile = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const f = e.dataTransfer.files && e.dataTransfer.files[0];
    if (f && f.type.startsWith('image/')) {
      handleFile(f);
    } else if (f) {
      toast({ title: 'Invalid file', description: 'Please upload an image file.', variant: 'destructive' });
    }
  };

  const onChooseFile = () => {
    fileInputRef.current?.click();
  };

  const onFileChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    const f = e.target.files && e.target.files[0];
    if (f) {
      if (!f.type.startsWith('image/')) {
        toast({ title: 'Invalid file', description: 'Please upload an image file.', variant: 'destructive' });
        return;
      }
      handleFile(f);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
    }
  };

  // Placeholder for title enhancement - will be connected to AI/automation later
  const generateTitle = () => {
    const currentTitle = watch('title');
    if (!currentTitle) return;

    // TODO: Replace with actual AI integration
    const enhanced = currentTitle
      .split(/\s+/)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');

    setValue('title', enhanced);
    toast({ 
      title: 'Title Enhanced', 
      description: 'This is a placeholder. AI enhancement will be integrated later.',
      variant: 'default'
    });
  };

  // Placeholder for summary generation
  const generateSummary = () => {
    const title = watch('title');
    if (!title) return;

    // TODO: Replace with actual AI integration
    const demoSummary = `This newsletter explores ${title.toLowerCase()}`;
    setSummary(demoSummary);
    toast({ 
      title: 'Summary Generated', 
      description: 'This is a placeholder. AI generation will be integrated later.',
      variant: 'default'
    });
  };

  // Placeholder for tags generation
  const generateTags = () => {
    const title = watch('title');
    if (!title) return;

    // TODO: Replace with actual AI integration
    const demoTags = title.toLowerCase().split(' ').filter(word => word.length > 3).join(', ');
    setTags(demoTags);
    toast({ 
      title: 'Tags Generated', 
      description: 'This is a placeholder. AI generation will be integrated later.',
      variant: 'default'
    });
  };

  // Placeholder for content generation
  const generateContent = () => {
    const title = watch('title');
    if (!title) return;

    // TODO: Replace with actual AI integration
    const demoContent = `<h1>${title}</h1><p>This is an auto-generated newsletter content about ${title}. The full content will be generated using AI integration.</p>`;
    setQuillContent(demoContent);
    toast({ 
      title: 'Content Generated', 
      description: 'This is a placeholder. AI generation will be integrated later.',
      variant: 'default'
    });
  };

  // Placeholder for image generation
  const generateImage = () => {
    const prompt = imagePrompt || watch('title');
    if (!prompt) return;

    // TODO: Replace with actual n8n automation integration
    toast({ 
      title: 'Generating Image', 
      description: 'This is a placeholder. Image generation will be integrated with n8n later.',
      variant: 'default'
    });
  };

  // Helper to get plain text length from Quill content
  const getPlainTextLength = (htmlContent: string): number => {
    return htmlContent.replace(/<[^>]*>/g, '').trim().length;
  };

  const onFormSubmit = async (data: FormValues) => {
    // Validate content length
    if (getPlainTextLength(quillContent) < 50) {
      toast({ 
        title: 'Validation Error', 
        description: 'Content must be at least 50 characters long.', 
        variant: 'destructive' 
      });
      return;
    }

    const newsletterData: CreateNewsletterRequest | UpdateNewsletterRequest = {
      title: data.title,
      content: quillContent, // Use Quill content instead of textarea
      category: category || undefined,
      summary: summary || undefined,
      tags: tags ? tags.split(',').map((t) => t.trim()).filter(Boolean) : undefined,
      // keep image (URL) for fallback
      image: data.image || undefined,
    } as any;

    // Always use FormData for consistency
    const formData = new FormData();
    
    // Add JSON data as a string
    formData.append('data', JSON.stringify(newsletterData));
    
    // Add file if present
    if (selectedFile) {
      formData.append('file', selectedFile);
    }

    try {
      await onSubmit(formData as any);
      toast({ 
        title: newsletter ? 'Newsletter Updated' : 'Newsletter Created', 
        description: `Newsletter has been successfully ${newsletter ? 'updated' : 'created'}.` 
      });
    } catch (err) {
      toast({ 
        title: newsletter ? 'Update Failed' : 'Creation Failed', 
        description: `Failed to ${newsletter ? 'update' : 'create'} newsletter. Please try again.`, 
        variant: 'destructive' 
      });
    }
  };

  // React Quill modules configuration
  const quillModules = {
    toolbar: [
      [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'script': 'sub'}, { 'script': 'super' }],
      [{ 'indent': '-1'}, { 'indent': '+1' }],
      [{ 'color': [] }, { 'background': [] }],
      ['link', 'image', 'video'],
      ['clean']
    ],
  };

  const quillFormats = [
    'header',
    'bold', 'italic', 'underline', 'strike',
    'list', 'bullet',
    'script',
    'indent',
    'color', 'background',
    'link', 'image', 'video'
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      {!hideHeader && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={onCancel} className="p-2">
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="admin-title">{newsletter ? 'Edit Newsletter' : 'Create New Newsletter'}</h1>
              <p className="admin-caption">{newsletter ? 'Update your existing newsletter' : 'Write and publish a new newsletter'}</p>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 gap-6">
          {/* Title */}
          <Card className="admin-card">
            <CardHeader>
              <CardTitle className="admin-section-title">Newsletter Title</CardTitle>
              <CardDescription>Write a compelling title for your newsletter</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Input
                  {...register('title', {
                    required: 'Title is required',
                    minLength: { value: 5, message: 'Title must be at least 5 characters' }
                  })}
                  placeholder="Enter newsletter title..."
                  className="h-12 text-lg"
                />
                {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
                <div className="flex items-start justify-between">
                  <Button 
                    variant="secondary"
                    size="sm"
                    onClick={generateTitle} 
                    className="px-3"
                    title="Generate enhanced title from your idea"
                    disabled={!watch('title')}
                  >
                    <Sparkles className="w-4 h-4 mr-2" />
                    Enhance Title
                  </Button>
                  <p className="text-xs text-muted-foreground">{title?.length || 0} characters</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Cover Image */}
          <Card className="admin-card">
            <CardHeader>
              <CardTitle className="admin-section-title flex items-center gap-2">
                <Image className="w-5 h-5" />
                Cover Image
              </CardTitle>
              <CardDescription>Add a cover image for your newsletter</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={onFileChange} />
                
                <div className="space-y-2">
                  <Input
                    placeholder="Describe the image you want..."
                    className="h-12 text-lg"
                    value={imagePrompt}
                    onChange={(e) => setImagePrompt(e.target.value)}
                  />
                  <div className="flex items-start justify-between">
                    <Button 
                      variant="secondary"
                      size="sm"
                      onClick={generateImage} 
                      className="px-3"
                      title="Generate image from your description"
                      disabled={!imagePrompt && !watch('title')}
                    >
                      <Sparkles className="w-4 h-4 mr-2" />
                      Generate Image
                    </Button>
                    <p className="text-xs text-muted-foreground">{imagePrompt?.length || 0} characters</p>
                  </div>
                </div>

                <div
                  onDrop={onDropFile}
                  onDragOver={(e) => e.preventDefault()}
                  onDragEnter={(e) => e.preventDefault()}
                  className="border-dashed border-2 border-border rounded-lg p-4 flex flex-col items-center justify-center text-center cursor-pointer min-h-[120px]"
                  onClick={onChooseFile}
                >
                  {previewUrl ? (
                    <div className="w-full max-w-md">
                      <div className="relative rounded-lg overflow-hidden border border-border">
                        <img src={previewUrl} alt="Cover preview" className="w-full h-48 object-cover" />
                        <button
                          type="button"
                          className="absolute top-2 right-2 bg-white/80 rounded-full p-1"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleFile(null);
                          }}
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">Click or drop to replace image</p>
                    </div>
                  ) : (
                    <div>
                      <div className="w-48 h-20 flex items-center justify-center bg-muted rounded mb-2">
                        <Image className="w-8 h-8 text-muted-foreground" />
                      </div>
                      <p className="text-sm">Drag & drop an image here, or click to select</p>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Category */}
          <Card className="admin-card">
            <CardHeader>
              <CardTitle className="admin-section-title">Category</CardTitle>
              <CardDescription>Choose or enter a category for this newsletter</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label>Category</Label>
                <Input
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Enter category..."
                  className="h-10"
                />
              </div>
            </CardContent>
          </Card>

          {/* Summary */}
          <Card className="admin-card">
            <CardHeader>
              <CardTitle className="admin-section-title">Summary</CardTitle>
              <CardDescription>Short summary shown in lists and previews</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label>Summary</Label>
                <Input
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Short summary..."
                  className="h-10"
                />
                <div className="flex items-start justify-between">
                  <Button 
                    variant="secondary"
                    size="sm"
                    onClick={generateSummary} 
                    className="px-3"
                    title="Generate summary from title"
                    disabled={!watch('title')}
                  >
                    <Sparkles className="w-4 h-4 mr-2" />
                    Generate Summary
                  </Button>
                  <p className="text-xs text-muted-foreground">{summary?.length || 0} characters</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tags */}
          <Card className="admin-card">
            <CardHeader>
              <CardTitle className="admin-section-title">Tags</CardTitle>
              <CardDescription>Comma-separated tags to help categorize the newsletter</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label>Tags</Label>
                <Input
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="tag1, tag2, tag3"
                  className="h-10"
                />
                <div className="flex items-start justify-between">
                  <Button 
                    variant="secondary"
                    size="sm"
                    onClick={generateTags} 
                    className="px-3"
                    title="Generate tags from title"
                    disabled={!watch('title')}
                  >
                    <Sparkles className="w-4 h-4 mr-2" />
                    Generate Tags
                  </Button>
                  <p className="text-xs text-muted-foreground">Enter tags separated by commas</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Content with React Quill */}
          <Card className="admin-card">
            <CardHeader>
              <CardTitle className="admin-section-title">Content</CardTitle>
              <CardDescription>Write your newsletter content with rich text formatting</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="quill-wrapper border rounded-md">
                  <ReactQuill
                    theme="snow"
                    value={quillContent}
                    onChange={setQuillContent}
                    modules={quillModules}
                    formats={quillFormats}
                    placeholder="Write your newsletter content here..."
                    className=''
                  />
                </div>
                <div className="flex items-start justify-between">
                  <Button 
                    variant="secondary"
                    size="sm"
                    onClick={generateContent} 
                    className="px-3"
                    title="Generate content from title"
                    disabled={!watch('title')}
                  >
                    <Sparkles className="w-4 h-4 mr-2" />
                    Generate Content
                  </Button>
                  <div className="text-right">
                    {getPlainTextLength(quillContent) < 50 && getPlainTextLength(quillContent) > 0 && (
                      <p className="text-sm text-destructive">Content must be at least 50 characters</p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {getPlainTextLength(quillContent)} characters
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <Card className="admin-card">
            <CardContent className="pt-6">
              <div className="flex gap-3 justify-end">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={onCancel} 
                  disabled={isSubmitting} 
                  className="min-w-[120px] text-white hover:text-black"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={isSubmitting || getPlainTextLength(quillContent) < 50} 
                  className="min-w-[120px] admin-btn-primary"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      {submitButtonText}...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      {submitButtonText}
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

      </form>
    </div>
  );
};

export default NewsletterForm;