import { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExternalPortalModal } from './components/ExternalPortalModal';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { SahayChatbot } from './components/SahayChatbot';
import { ScrollToTop } from './components/ScrollToTop';
import { AuthProvider } from './contexts/AuthContext';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import { AdminDashboard } from './pages/AdminDashboard';
import { AdminLogin } from './pages/AdminLogin';
import { AfterSurvey } from './pages/AfterSurvey';
import { AwarenessTools } from './pages/AwarenessTools';
import { BeforeSurvey } from './pages/BeforeSurvey';
import { Feedback } from './pages/Feedback';
import { Home } from './pages/Home';
import { NotFound } from './pages/NotFound';
import { TaxGuide } from './pages/TaxGuide';

function AppShell() {
  const { t } = useLanguage();
  const [portalModalOpen, setPortalModalOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:nb-btn-sm focus:bg-signal focus:text-ink focus:text-sm focus:font-bold"
      >
        {t.common.skipToContent}
      </a>

      <ScrollToTop />
      <Navbar onOpenChat={() => setChatOpen(true)} />

      <main id="main-content" className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <Home
                onOpenPortalModal={() => setPortalModalOpen(true)}
                onOpenChat={() => setChatOpen(true)}
              />
            }
          />
          <Route
            path="/guide"
            element={<TaxGuide onOpenPortalModal={() => setPortalModalOpen(true)} />}
          />
          <Route path="/survey/before" element={<BeforeSurvey />} />
          <Route path="/survey/after" element={<AfterSurvey />} />
          <Route path="/feedback" element={<Feedback />} />
          <Route path="/poster" element={<AwarenessTools />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <Footer onOpenPortalModal={() => setPortalModalOpen(true)} />
      <ExternalPortalModal isOpen={portalModalOpen} onClose={() => setPortalModalOpen(false)} />
      <SahayChatbot
        isOpen={chatOpen}
        onOpen={() => setChatOpen(true)}
        onClose={() => setChatOpen(false)}
        onOpenPortalModal={() => setPortalModalOpen(true)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <AuthProvider>
          <BrowserRouter>
            <AppShell />
          </BrowserRouter>
        </AuthProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}
