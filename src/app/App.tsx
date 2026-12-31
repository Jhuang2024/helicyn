import { lazy } from 'react';
import { useLocale } from '@/app/i18n/locale';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { HomePage } from '@/pages/HomePage';
import { PlatformGate } from '@/components/common/PlatformGate';

// Marketing/legal pages are small; the Control Plane and its charts are heavy
// and lazy-loaded so a visitor reading a research page never downloads the
// simulation bundle.
const PartnerDetailsPage = lazy(() => import('@/pages/PartnerDetailsPage'));
const PlatformPage = lazy(() => import('@/pages/PlatformPage'));
const ModelValidationPage = lazy(() => import('@/pages/ModelValidationPage'));
const ResearchPage = lazy(() => import('@/pages/ResearchPage'));
const ReportPage = lazy(() => import('@/pages/ReportPage'));
const PatchNotesPage = lazy(() => import('@/pages/PatchNotesPage'));
const PartnersPage = lazy(() => import('@/pages/PartnersPage'));
const AboutPage = lazy(() => import('@/pages/AboutPage'));
const CareersPage = lazy(() => import('@/pages/CareersPage'));
const OnboardingPage = lazy(() => import('@/pages/OnboardingPage'));
const LoginPage = lazy(() => import('@/pages/LoginPage'));
const AuthCallbackPage = lazy(() => import('@/pages/AuthCallbackPage'));
const TermsPage = lazy(() => import('@/pages/TermsPage'));
const ProfilePage = lazy(() => import('@/pages/ProfilePage'));
const PartnerPortalPage = lazy(() => import('@/pages/PartnerPortalPage'));
const ControlPlanePage = lazy(() => import('@/pages/ControlPlanePage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

export function App() {
  useLocale();
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="platform" element={<PlatformGate><PlatformPage /></PlatformGate>} />
        <Route path="partner-details" element={<PlatformGate><PartnerDetailsPage /></PlatformGate>} />
        <Route path="technical-overview" element={<Navigate to="/research" replace />} />
        <Route path="model-validation" element={<ModelValidationPage />} />
        <Route path="research" element={<PlatformGate><ResearchPage /></PlatformGate>} />
        <Route path="report" element={<PlatformGate><ReportPage /></PlatformGate>} />
        <Route path="patch-notes" element={<PlatformGate><PatchNotesPage /></PlatformGate>} />
        <Route path="partners" element={<PartnersPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="careers" element={<CareersPage />} />
        <Route path="onboarding" element={<OnboardingPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="auth-callback" element={<AuthCallbackPage />} />
        <Route path="terms" element={<TermsPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="partner-portal" element={<PartnerPortalPage />} />
        <Route path="control-plane" element={<PlatformGate><ControlPlanePage /></PlatformGate>} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
