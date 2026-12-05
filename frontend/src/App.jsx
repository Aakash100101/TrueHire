import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import ApplicationForm from './components/ApplicationForm';
import FeatureGrid from './components/FeatureGrid';
import TrustPrivacySection from './components/TrustPrivacySection';
import ArchitectureSection from './components/ArchitectureSection';
import RecruiterDashboard from './components/RecruiterDashboard';
import Footer from './components/Footer';
import { checkBackendHealth } from './services/api';

export default function App() {
  const [activeView, setActiveView] = useState('landing');
  const [refreshKey, setRefreshKey] = useState(0);
  const [healthState, setHealthState] = useState({
    loading: true,
    status: 'idle',
    data: null,
    error: null,
    latencyMs: undefined,
  });

  const probeHealth = useCallback(async () => {
    setHealthState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const data = await checkBackendHealth();
      setHealthState({
        loading: false,
        status: data.status || 'healthy',
        data,
        error: null,
        latencyMs: data.latencyMs,
      });
    } catch (err) {
      setHealthState({
        loading: false,
        status: 'error',
        data: null,
        error: err.message || 'Unable to connect to TruHire backend API',
        latencyMs: undefined,
      });
    }
  }, []);

  useEffect(() => {
    probeHealth();
    const intervalId = setInterval(probeHealth, 30000);
    return () => clearInterval(intervalId);
  }, [probeHealth]);

  const handleNavigateView = useCallback((view, hash) => {
    setActiveView(view);
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior = prefersReducedMotion ? 'auto' : 'smooth';

    requestAnimationFrame(() => {
      if (view === 'landing' && hash && hash !== '#') {
        document.getElementById(hash.slice(1))?.scrollIntoView({ behavior, block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior });
      }
    });
  }, []);

  return (
    <div className="min-h-screen bg-navy-950 text-slate-100 flex flex-col font-sans selection:bg-electric-500/30 selection:text-white">
      {/* Global Navigation Bar */}
      <Navbar
        healthState={healthState}
        activeView={activeView}
        onNavigateView={handleNavigateView}
      />

      {/* Main Content Body */}
      <main className="flex-grow">
        {activeView === 'dashboard' ? (
          <RecruiterDashboard
            refreshKey={refreshKey}
            onBackToIntake={() => handleNavigateView('landing', '#apply')}
          />
        ) : (
          <>
            <HeroSection />
            <ApplicationForm onSubmitted={() => setRefreshKey((k) => k + 1)} />
            <FeatureGrid />
            <TrustPrivacySection />
            <ArchitectureSection />
          </>
        )}
      </main>

      {/* Global Footer */}
      <Footer />
    </div>
  );
}
