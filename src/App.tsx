import { lazy, Suspense, useEffect, useRef, type ReactNode } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import AppErrorBoundary from "@/components/AppErrorBoundary";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Index from "./pages/Index";

const BuyersForm = lazy(() => import("./pages/BuyersForm"));
const TrialReport = lazy(() => import("./pages/TrialReport"));
const ChefPartners = lazy(() => import("./pages/ChefPartners"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogPost = lazy(() => import("./pages/BlogPost"));
const SeoDashboard = lazy(() => import("./pages/SeoDashboard"));
const ReferralProgram = lazy(() => import("./pages/ReferralProgram"));
const ROICalculator = lazy(() => import("./pages/ROICalculator"));
const Careers = lazy(() => import("./pages/Careers"));
const JobDetail = lazy(() => import("./pages/JobDetail"));
const AceiteParaFreir = lazy(() => import("./pages/AceiteParaFreir"));
const Suministros = lazy(() => import("./pages/Suministros"));
const SuministroProducto = lazy(() => import("./pages/SuministroProducto"));
const SuministrosCategoria = lazy(() => import("./pages/SuministrosCategoria"));
const AceiteVegetal = lazy(() => import("./pages/AceiteVegetal"));
const AceiteDeCocina = lazy(() => import("./pages/AceiteDeCocina"));
const Privacidad = lazy(() => import("./pages/Privacidad"));
const NotFound = lazy(() => import("./pages/NotFound"));

export const queryClient = new QueryClient();

const RouteLoader = () => (
  <div className="flex min-h-screen items-center justify-center bg-background px-6 text-center text-foreground">
    <div className="space-y-3">
      <p className="text-sm font-semibold uppercase tracking-[0.24em] text-muted-foreground">Bonlife</p>
      <p className="text-lg font-medium">Loading the page...</p>
    </div>
  </div>
);

type RouterShell = (props: { children: ReactNode }) => JSX.Element;
// The Whop pixel in index.html records the first page view; this records in-app navigation.
const PixelPageViews = () => {
  const { pathname } = useLocation();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    (window as unknown as { whop?: { track: (e: string) => void } }).whop?.track("page");
  }, [pathname]);
  return null;
};
const BrowserShell: RouterShell = ({ children }) => (
  <BrowserRouter>
    <PixelPageViews />
    {children}
  </BrowserRouter>
);

export const AppTree = ({ Router }: { Router: RouterShell }) => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AppErrorBoundary>
        <Router>
          <Suspense fallback={<RouteLoader />}>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/index" element={<Index />} />
              <Route path="/aceite-para-freir" element={<AceiteParaFreir />} />
              <Route path="/aceite-de-cocina" element={<AceiteDeCocina />} />
              <Route path="/aceite-vegetal" element={<AceiteVegetal />} />
              <Route path="/suministros" element={<Suministros />} />
              <Route path="/suministros/:categoria" element={<SuministrosCategoria />} />
              <Route path="/suministros/:categoria/:producto" element={<SuministroProducto />} />
              <Route path="/privacidad" element={<Privacidad />} />
              <Route path="/formulario-comprador" element={<BuyersForm />} />
              <Route path="/reporte-piloto" element={<TrialReport />} />
              <Route path="/chef-partners" element={<ChefPartners />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:slug" element={<BlogPost />} />
              <Route path="/seo-dashboard" element={<SeoDashboard />} />
              <Route path="/seo" element={<SeoDashboard />} />
              <Route path="/referidos" element={<ReferralProgram />} />
              <Route path="/calculadora-ahorro" element={<ROICalculator />} />
              <Route path="/empleos" element={<Careers />} />
              <Route path="/empleos/:slug" element={<JobDetail />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </Router>
      </AppErrorBoundary>
    </TooltipProvider>
  </QueryClientProvider>
);

const App = () => <AppTree Router={BrowserShell} />;

export default App;
