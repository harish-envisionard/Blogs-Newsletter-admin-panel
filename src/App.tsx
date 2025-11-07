import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { NewsletterProvider } from "@/contexts/NewsletterContext";
import AdminLayout from "@/components/admin/AdminLayout";
import LoginPage from "@/pages/LoginPage";
import Dashboard from "@/pages/admin/DashBoard";
import ManageBlogs from "@/pages/admin/ManageBlogs";
import CreateBlog from "@/pages/admin/CreateBlog";
import EditBlog from "@/pages/admin/EditBlog";
import ManageNewsletters from "@/pages/newsletters/ManageNewsletters";
import CreateNewsletter from "@/pages/newsletters/CreateNewsletter";
import EditNewsletter from "@/pages/newsletters/EditNewsletter";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <NewsletterProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<Index />} />
              
              {/* Admin authentication */}
              <Route path="/admin/login" element={<LoginPage />} />
              
              {/* Protected admin routes */}
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="blogs" element={<ManageBlogs />} />
                <Route path="blogs/create" element={<CreateBlog />} />
                <Route path="blogs/edit/:id" element={<EditBlog />} />
                <Route path="newsletters" element={<ManageNewsletters />} />
                <Route path="newsletters/create" element={<CreateNewsletter />} />
                <Route path="newsletters/edit/:id" element={<EditNewsletter />} />
              </Route>
              
              {/* Redirect /admin paths to login if not authenticated */}
              <Route path="/admin/*" element={<Navigate to="/admin/login" replace />} />
              
              {/* Catch-all 404 route */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </NewsletterProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
