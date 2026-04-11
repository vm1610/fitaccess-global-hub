
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Studios from "./pages/Studios";
import Classes from "./pages/Classes";
import QRCodes from "./pages/QRCodes";
import Plans from "./pages/Plans";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import Scanner from "./pages/Scanner";
import ActivityLog from "./pages/ActivityLog";
import DashboardLayout from "./components/DashboardLayout";
import PartnerLogin from "./pages/PartnerLogin";
import Partners from "./pages/Partners";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import { ProtectedDashboard } from "./components/ProtectedDashboard";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/studios" element={<Studios />} />
          <Route path="/classes" element={<Classes />} />
          <Route path="/qr-codes" element={<QRCodes />} />
          <Route path="/plans" element={<Plans />} />
          <Route path="/profile" element={<Profile />} />
          {/* Partner Login */}
          <Route path="/partner-login" element={<PartnerLogin />} />
          {/* Public marketing pages */}
          <Route path="/partners" element={<Partners />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          {/* Gym Partner Dashboard */}
          <Route
            path="/dashboard"
            element={
              <ProtectedDashboard>
                <DashboardLayout>
                  <Scanner />
                </DashboardLayout>
              </ProtectedDashboard>
            }
          />
          <Route
            path="/dashboard/activity"
            element={
              <ProtectedDashboard>
                <DashboardLayout>
                  <ActivityLog />
                </DashboardLayout>
              </ProtectedDashboard>
            }
          />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
