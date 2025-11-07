import React, { useState } from 'react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { 
  Search, 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  CheckCircle, 
  XCircle,
  Calendar,
  User,
  FileText,
  Clock,
  Filter,
  MoreVertical
} from 'lucide-react';
import { Blog } from '@/services/blogApi';
import { useToast } from '@/hooks/use-toast';

interface BlogGridProps {
  blogs: Blog[];
  onEdit: (blog: Blog) => void;
  onDelete: (blogId: string) => void;
  onUpdateStatus: (blogId: string, status: 'approved' | 'rejected') => void;
  isLoading?: boolean;
}

const BlogGrid: React.FC<BlogGridProps> = ({
  blogs,
  onEdit,
  onDelete,
  onUpdateStatus,
  isLoading = false
}) => {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [deleteDialog, setDeleteDialog] = useState<{ isOpen: boolean; blogId: string; blogTitle: string }>({
    isOpen: false,
    blogId: '',
    blogTitle: ''
  });

  // Filter blogs based on search and status
  const filteredBlogs = blogs.filter((blog) => {
    const lowerSearch = searchTerm.trim().toLowerCase();

    const titleLower = String(blog.title || '').toLowerCase();

    // Support both tags array and category string
    const tagsOrCategory = Array.isArray((blog as any).tags)
      ? (blog as any).tags.join(' ')
      : String((blog as any).category || '');
    const tagsLower = String(tagsOrCategory).toLowerCase();

    const summaryLower = String((blog as any).summary || '').toLowerCase();

    const matchesSearch =
      !lowerSearch ||
      titleLower.includes(lowerSearch) ||
      tagsLower.includes(lowerSearch) ||
      summaryLower.includes(lowerSearch);

    const matchesStatus = statusFilter === 'all' || blog.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: Blog['status']) => {
    switch (status) {
      case 'approved':
        return (
          <Badge variant="secondary" className="bg-green-50 text-green-700 border-green-200">
            <CheckCircle className="w-3 h-3 mr-1" />
            Approved
          </Badge>
        );
      case 'rejected':
        return (
          <Badge variant="secondary" className="bg-red-50 text-red-700 border-red-200">
            <XCircle className="w-3 h-3 mr-1" />
            Rejected
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary" className="bg-yellow-50 text-yellow-700 border-yellow-200">
            <Clock className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        );
    }
  };

  const truncateText = (text: string, maxLength: number = 100) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  const handleStatusUpdate = async (blogId: string, status: 'approved' | 'rejected') => {
    try {
      await onUpdateStatus(blogId, status);
      toast({
        title: "Status Updated",
        description: `Blog has been ${status}.`,
      });
    } catch (error) {
      toast({
        title: "Update Failed",
        description: "Failed to update blog status. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDelete = (blog: Blog) => {
    setDeleteDialog({
      isOpen: true,
      blogId: blog.id,
      blogTitle: blog.title
    });
  };

  const confirmDelete = async () => {
    try {
      await onDelete(deleteDialog.blogId);
      toast({
        title: "Blog Deleted",
        description: "The blog has been successfully deleted.",
      });
      setDeleteDialog({ isOpen: false, blogId: '', blogTitle: '' });
    } catch (error) {
      toast({
        title: "Delete Failed",
        description: "Failed to delete the blog. Please try again.",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <Card className="admin-card">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="border rounded-lg p-4 space-y-3">
                <div className="h-32 bg-muted animate-pulse rounded" />
                <div className="space-y-2">
                  <div className="h-4 bg-muted animate-pulse rounded w-3/4" />
                  <div className="h-3 bg-muted animate-pulse rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="admin-card">
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div>
              <CardTitle className="admin-section-title">Blogs</CardTitle>
              <CardDescription>
                {filteredBlogs.length} of {blogs.length} blogs
              </CardDescription>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search blogs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-full sm:w-[250px]"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-[130px]">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-6">
          {filteredBlogs.length === 0 ? (
            <div className="text-center py-12">
              <p className="admin-body text-muted-foreground mb-2">
                {searchTerm || statusFilter !== 'all'
                  ? 'No blogs match your filters'
                  : 'No blogs found'}
              </p>
              <p className="admin-caption">
                {searchTerm || statusFilter !== 'all'
                  ? 'Try adjusting your search criteria'
                  : 'Create your first blog to get started'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredBlogs.map((blog) => (
                <Card key={blog.id} className="group hover:shadow-md transition-shadow">
                  <div className="relative">
                    <div className="aspect-video bg-muted rounded-t-lg overflow-hidden">
                      {(blog as any).image ? (
                        <img
                          src={(blog as any).image}
                          alt={blog.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                          <FileText className="w-12 h-12" />
                        </div>
                      )}
                    </div>
                    <div className="absolute top-2 left-2">
                      {getStatusBadge(blog.status)}
                    </div>
                    <div className="absolute top-2 right-2">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="secondary" size="sm" className="h-8 w-8 p-0 opacity-80 hover:opacity-100">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-[200px]">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => onEdit(blog)}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                          {blog.status === 'pending' && (
                            <>
                              <DropdownMenuItem
                                onClick={() => handleStatusUpdate(blog.id, 'approved')}
                              >
                                <CheckCircle className="mr-2 h-4 w-4 text-green-600" />
                                Approve
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleStatusUpdate(blog.id, 'rejected')}
                              >
                                <XCircle className="mr-2 h-4 w-4 text-red-600" />
                                Reject
                              </DropdownMenuItem>
                            </>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => handleDelete(blog)}
                            className="text-red-600"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                  
                  <CardContent className="p-4">
                    <div className="space-y-2">
                      <h3 className="font-semibold text-sm leading-tight line-clamp-2">
                        {blog.title}
                      </h3>
                      {(blog as any).summary && (
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {truncateText((blog as any).summary, 120)}
                        </p>
                      )}
                      
                      <div className="flex items-center justify-between pt-2 text-xs text-muted-foreground">
                        <div className="flex flex-col">
                          <span>{format(new Date(blog.createdAt), 'MMM dd, yyyy')}</span>
                          {blog.author && (
                            <div className="flex items-center gap-1 mt-1">
                              <User className="w-3 h-3" />
                              <span className="truncate">{blog.author}</span>
                            </div>
                          )}
                        </div>
                        {(blog as any).category && (
                          <Badge variant="outline" className="text-xs">
                            {(blog as any).category}
                          </Badge>
                        )}
                      </div>

                      {(blog as any).tag && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {(blog as any).tag.split(',').slice(0, 3).map((tag: string, idx: number) => (
                            <Badge key={idx} variant="secondary" className="text-xs px-2 py-0">
                              {tag.trim()}
                            </Badge>
                          ))}
                          {(blog as any).tag.split(',').length > 3 && (
                            <Badge variant="secondary" className="text-xs px-2 py-0">
                              +{(blog as any).tag.split(',').length - 3}
                            </Badge>
                          )}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialog.isOpen} onOpenChange={(open) => setDeleteDialog({ isOpen: open, blogId: '', blogTitle: '' })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the blog
              {deleteDialog.blogTitle && ` "${deleteDialog.blogTitle}"`} from the system.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default BlogGrid;