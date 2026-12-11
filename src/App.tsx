import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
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

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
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
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
