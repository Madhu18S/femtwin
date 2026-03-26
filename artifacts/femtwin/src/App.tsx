import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/Layout";
import { Dashboard } from "@/pages/Dashboard";
import { TwinPage } from "@/pages/TwinPage";
import { SymptomsPage } from "@/pages/SymptomsPage";
import { PostpartumPage } from "@/pages/PostpartumPage";
import { ProfilePage } from "@/pages/ProfilePage";
import { AcneMapPage } from "@/pages/AcneMapPage";
import { LabUploadPage } from "@/pages/LabUploadPage";
import { LoginPage } from "@/pages/LoginPage";
import NotFound from "@/pages/not-found";
import { useAuth } from "@workspace/replit-auth-web";

const queryClient = new QueryClient();

function Router() {
  const { isLoading, isAuthenticated } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-muted-foreground text-sm font-mono tracking-widest">INITIALIZING...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/twin" component={TwinPage} />
        <Route path="/symptoms" component={SymptomsPage} />
        <Route path="/postpartum" component={PostpartumPage} />
        <Route path="/profile" component={ProfilePage} />
        <Route path="/acne-map" component={AcneMapPage} />
        <Route path="/lab-upload" component={LabUploadPage} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
