import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { AuthProvider } from "@/hooks/useAuth";
import { ThemeProvider } from "@/hooks/useTheme";
import { FloatingThemeButton } from "@/components/FloatingThemeButton";

// Load route modules only when their route is visited. The editor and generator
// have heavier dependencies and should not delay the public homepage.
const Homepage = lazy(() => import("@/pages/HomePage"));
const Index = lazy(() => import("./pages/Index"));
const GeneratorPage = lazy(() =>
  import("@/pages/GeneratorPage").then((module) => ({ default: module.GeneratorPage }))
);
const Dashboard = lazy(() => import("@/pages/Dashboard"));
const OrganizerDashboard = lazy(() => import("@/pages/OrganizerDashboard"));
const OrganizerEventForm = lazy(() => import("@/pages/OrganizerEventForm"));
const AdminDashboard = lazy(() => import("@/pages/AdminDashboard"));
const Explore = lazy(() => import("@/pages/Explore"));
const TemplateDetail = lazy(() => import("@/pages/TemplateDetail"));
const SignIn = lazy(() => import("@/pages/SignIn"));
const SignUp = lazy(() => import("@/pages/SignUp"));
const ForgotPassword = lazy(() => import("@/pages/ForgotPassword"));
const ResetPassword = lazy(() => import("@/pages/ResetPassword"));
const NotFound = lazy(() => import("@/pages/NotFound"));

// Keep cached server data across ordinary focus changes instead of immediately
// refetching every active query when the user returns to the tab.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 5 * 60_000,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      retry: 1,
    },
  },
});

const RouteLoadingState = () => (
  <div
    role="status"
    aria-label="Loading page"
    className="min-h-screen flex items-center justify-center bg-background text-muted-foreground"
  >
    <Loader2 className="h-5 w-5 animate-spin" />
  </div>
);

const App = () => {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner position="bottom-center" />
            <FloatingThemeButton />

            <Suspense fallback={<RouteLoadingState />}>
              <Routes>
                <Route path="/" element={<Homepage />} />

                {/* Auth Pages */}
                <Route path="/signin" element={<SignIn />} />
                <Route path="/signup" element={<SignUp />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />

                {/* Create New Designs */}
                <Route path="/create" element={<Index />} />
                <Route path="/edit/:slug" element={<Index />} />

                {/* User Dashboard */}
                <Route path="/dashboard" element={<Dashboard />} />

                {/* Organiser workspace and draft event management */}
                <Route path="/organizer" element={<OrganizerDashboard />} />
                <Route path="/organizer/events/new" element={<OrganizerEventForm />} />
                <Route path="/organizer/events/:eventId/edit" element={<OrganizerEventForm />} />

                {/* Admin Dashboard */}
                <Route path="/admin" element={<AdminDashboard />} />

                {/* Explore all templates */}
                <Route path="/explore" element={<Explore />} />

                {/* View & Customize Published Designs */}
                <Route path="/dp/:slug" element={<GeneratorPage />} />

                {/* Template Detail / Analytics Page */}
                <Route path="/template/:slug" element={<TemplateDetail />} />

                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </TooltipProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
};

export default App;
