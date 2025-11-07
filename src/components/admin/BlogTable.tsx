import React, { useState } from 'react';
import { format } from 'date-fns';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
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
  Search, 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  CheckCircle, 
  XCircle,
  Eye
} from 'lucide-react';
import { Blog } from '@/services/blogApi';
import { useToast } from '@/hooks/use-toast';

interface BlogTableProps {
  blogs: Blog[];
  onEdit: (blog: Blog) => void;
  onDelete: (blogId: string) => void;
  onUpdateStatus: (blogId: string, status: 'approved' | 'rejected') => void;
  isLoading?: boolean;
}

const BlogTable: React.FC<BlogTableProps> = ({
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

  // Filter blogs based on search and status (defensive: handle missing fields and migrated schema)
  const filteredBlogs = blogs.filter((blog) => {
    const lowerSearch = searchTerm.trim().toLowerCase();

    const titleLower = String(blog.title || '').toLowerCase();

    // `tags` may have been migrated to `category` (string). Support both.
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
    const variants = {
      pending: 'status-pending',
      approved: 'status-success',
      rejected: 'status-rejected'
    };
    
    return (
      <Badge className={variants[status]} variant="secondary">
        {status && status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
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
      <div className="admin-card">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="admin-card">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted w-4 h-4" />
              <Input
                placeholder="Search blogs by title or tags..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 h-10 text-muted"
              />
            </div>
          </div>
          <div className="w-full sm:w-48 text-muted">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-10">
                <SelectValue placeholder="Filter by status" />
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
      </div>

      {/* Table */}
      <div className="admin-card">
        <div className="rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30">
                <TableHead className="font-semibold">Title</TableHead>
                <TableHead className="font-semibold">Status</TableHead>
                <TableHead className="font-semibold">Tags</TableHead>
                <TableHead className="font-semibold">Created</TableHead>
                <TableHead className="font-semibold text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredBlogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">
                    <div className="text-muted-foreground">
                      {searchTerm || statusFilter !== 'all' 
                        ? 'No blogs match your search criteria.'
                        : 'No blogs found. Create your first blog to get started.'
                      }
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredBlogs.map((blog) => (
                  <TableRow key={blog.id} className="hover:bg-muted/20">
                    <TableCell>
                      <div>
                        <div className="font-medium">{blog.title}</div>
                        {blog.author && (
                          <div className="text-sm text-muted-foreground">by {blog.author}</div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(blog.status)}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        {((blog as any).category) && (
                          <Badge variant="outline" className="text-xs text-muted-foreground">
                            {(blog as any).category}
                          </Badge>
                        )}
                        {((blog as any).summary) && (
                          <div className="text-xs text-muted-foreground truncate">{(blog as any).summary}</div>
                        )}
                        {((blog as any).tags && Array.isArray((blog as any).tags)) && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {((blog as any).tags as string[]).slice(0,3).map((tag, idx) => (
                              <Badge key={idx} variant="outline" className="text-xs px-1 py-0">
                                {tag.trim()}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="admin-caption">
                      {(() => {
                        const d = new Date(blog.createdAt as any);
                        return !isNaN(d.getTime()) ? format(d, 'MMM dd, yyyy') : '—';
                      })()}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => onEdit(blog)}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit Blog
                          </DropdownMenuItem>
                          {blog.status !== 'approved' && (
                            <DropdownMenuItem 
                              onClick={() => handleStatusUpdate(blog.id, 'approved')}
                              className="text-green-600"
                            >
                              <CheckCircle className="mr-2 h-4 w-4" />
                              Approve
                            </DropdownMenuItem>
                          )}
                          {blog.status !== 'rejected' && (
                            <DropdownMenuItem 
                              onClick={() => handleStatusUpdate(blog.id, 'rejected')}
                              className="text-red-600"
                            >
                              <XCircle className="mr-2 h-4 w-4" />
                              Reject
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            onClick={() => handleDelete(blog)}
                            className="text-destructive"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialog.isOpen} onOpenChange={(open) => 
        setDeleteDialog({ ...deleteDialog, isOpen: open })
      }>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete "{deleteDialog.blogTitle}". This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Blog
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default BlogTable;