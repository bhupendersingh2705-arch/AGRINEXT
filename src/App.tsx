import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Layout } from './components/Layout';
import { LandingPage } from './pages/LandingPage';
import { FarmerDashboard } from './pages/FarmerDashboard';
import { FarmProfilePage } from './pages/FarmProfilePage';
import { AskAgrinextPage } from './pages/AskAgrinextPage';
import { ResearchInProgressPage } from './pages/ResearchInProgressPage';
import { ResearchReportPage } from './pages/ResearchReportPage';
import { MyReportsPage } from './pages/MyReportsPage';

const ScrollManager: React.FC = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);
  return null;
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <ScrollManager />
        <Layout>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/dashboard" element={<FarmerDashboard />} />
            <Route path="/profile" element={<FarmProfilePage />} />
            <Route path="/ask" element={<AskAgrinextPage />} />
            <Route path="/research/:id" element={<ResearchInProgressPage />} />
            <Route path="/reports" element={<MyReportsPage />} />
            <Route path="/reports/:id" element={<ResearchReportPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;
