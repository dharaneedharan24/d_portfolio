import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { Analytics } from '@vercel/analytics/react';
import { ParticleBackground } from './components/effects/ParticleBackground.jsx';
import { CursorSystem } from './components/effects/CursorSystem.jsx';
import { ClickRippleLayer } from './components/effects/ClickRippleLayer.jsx';
import { ScrollProgressBar } from './components/effects/ScrollProgressBar.jsx';
import { ErrorBoundary } from './components/common/ErrorBoundary.jsx';
import { PortfolioPage } from './pages/PortfolioPage.jsx';

const AdminRoutePage = lazy(() =>
  import('./pages/AdminRoutePage.jsx').then((mod) => ({ default: mod.AdminRoutePage }))
);

const isVercelDeployment =
  typeof window !== 'undefined' && window.location.hostname.endsWith('.vercel.app');

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 text-[#F7E7CE]">
      <div className="cyber-card flex flex-col items-center gap-3 rounded-2xl px-8 py-6">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-[#F7E7CE]/25 border-t-[#E30B5C]" />
        <p className="font-mono-tech text-xs uppercase tracking-widest">Loading...</p>
      </div>
    </div>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <ScrollProgressBar />
          <ParticleBackground />
          <CursorSystem />
          <ClickRippleLayer />

          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<PortfolioPage />} />
              <Route path="/admin" element={<AdminRoutePage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
        {isVercelDeployment && <Analytics />}
      </MotionConfig>
    </ErrorBoundary>
  );
}

export default App;
