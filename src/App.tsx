import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import PageantPage from "./pages/PageantPage";
import VotePage from "./pages/VotePage";
import BasketballHub from "./pages/BasketballHub";
import BasketballAdminApp from "./pages/BasketballAdminApp";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Main Event Selection Hub Landing Page */}
          <Route path="/" element={<Index />} />

          {/* Pageant System Routes */}
          <Route path="/pageant" element={<PageantPage />} />
          <Route path="/pageant/admin" element={<PageantPage />} />
          <Route path="/pageant/vote" element={<VotePage />} />
          <Route path="/vote" element={<VotePage />} />

          {/* Basketball System Routes */}
          <Route path="/basketball" element={<BasketballHub />} />
          <Route path="/basketball/admin" element={<BasketballAdminApp />} />

          {/* Catch-all Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;