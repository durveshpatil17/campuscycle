import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { RouteGuard } from './components/RouteGuard';
import { LandingPage } from './pages/LandingPage';
import { RegisterPage } from './pages/RegisterPage';
import { HomePage } from './pages/HomePage';
import { ItemDetailsPage } from './pages/ItemDetailsPage';
import { SchedulePage } from './pages/SchedulePage';
import { ReviewPage } from './pages/ReviewPage';
import { RequestsPage } from './pages/RequestsPage';
import { RewardsPage } from './pages/RewardsPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminPage } from './pages/AdminPage';
import { NotFoundPage } from './pages/NotFoundPage';

function getPageTitle(pathname: string): string {
  if (pathname === '/') return "CampusCycle — Don't discard. Let it circulate.";
  if (pathname === '/register') return 'Register · CampusCycle';
  if (pathname === '/home') return 'Home · CampusCycle';
  if (pathname.startsWith('/request/item')) return 'Item Details · CampusCycle';
  if (pathname.startsWith('/request/schedule')) return 'Schedule Pickup · CampusCycle';
  if (pathname.startsWith('/request/review')) return 'Review Pickup · CampusCycle';
  if (pathname.startsWith('/requests/')) return 'Request Details · CampusCycle';
  if (pathname === '/requests') return 'My Requests · CampusCycle';
  if (pathname === '/rewards') return 'Cycle Points · CampusCycle';
  if (pathname === '/profile') return 'Profile · CampusCycle';
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return 'Team Portal · CampusCycle';
  }
  return 'Page Not Found · CampusCycle';
}

function RouteTitle() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = getPageTitle(pathname);
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <RouteTitle />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route
            path="/home"
            element={
              <RouteGuard>
                <HomePage />
              </RouteGuard>
            }
          />
          <Route
            path="/request"
            element={<Navigate to="/request/item" replace />}
          />
          <Route
            path="/request/item"
            element={
              <RouteGuard>
                <ItemDetailsPage />
              </RouteGuard>
            }
          />
          <Route
            path="/request/schedule"
            element={
              <RouteGuard>
                <SchedulePage />
              </RouteGuard>
            }
          />
          <Route
            path="/request/review"
            element={
              <RouteGuard>
                <ReviewPage />
              </RouteGuard>
            }
          />
          <Route
            path="/requests"
            element={
              <RouteGuard>
                <RequestsPage />
              </RouteGuard>
            }
          />
          <Route
            path="/requests/:id"
            element={
              <RouteGuard>
                <RequestsPage />
              </RouteGuard>
            }
          />
          <Route
            path="/rewards"
            element={
              <RouteGuard>
                <RewardsPage />
              </RouteGuard>
            }
          />
          <Route
            path="/profile"
            element={
              <RouteGuard>
                <ProfilePage />
              </RouteGuard>
            }
          />

          <Route path="/admin" element={<AdminPage />} />
          <Route path="/admin/*" element={<AdminPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
