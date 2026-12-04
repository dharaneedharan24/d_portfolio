import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ParticleBackground } from './components/effects/ParticleBackground.jsx';
import { CursorSystem } from './components/effects/CursorSystem.jsx';
import { ClickRippleLayer } from './components/effects/ClickRippleLayer.jsx';
import { ScrollProgressBar } from './components/effects/ScrollProgressBar.jsx';
import { PortfolioPage } from './pages/PortfolioPage.jsx';
import { AdminRoutePage } from './pages/AdminRoutePage.jsx';

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ScrollProgressBar />
        <ParticleBackground />
        <CursorSystem />
        <ClickRippleLayer />

        <Routes>
          <Route path="/" element={<PortfolioPage />} />
          <Route path="/admin" element={<AdminRoutePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
