import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import SiteLayout from "./components/SiteLayout.jsx";
import HomePage from "./pages/HomePage.jsx";
import ChatbotPage from "./pages/ChatbotPage.jsx";
import MapPage from "./pages/MapPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import AccountPage from "./pages/AccountPage.jsx";
import MentalPage from "./pages/MentalPage.jsx";
import DepressionTestPage from "./pages/DepressionTestPage.jsx";
import SelfEsteemTestPage from "./pages/SelfEsteemTestPage.jsx";
import HealthPage from "./pages/HealthPage.jsx";
import HealthTestPage from "./pages/HealthTestPage.jsx";
import StatusPage from "./pages/StatusPage.jsx";
import useAuthStore from "./stores/useAuthStore.js";

function RequireAuth({ children }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/chatbot" element={<ChatbotPage />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="/mental" element={<MentalPage />} />
        <Route path="/mental/depression" element={<DepressionTestPage />} />
        <Route path="/mental/self-esteem" element={<SelfEsteemTestPage />} />
        <Route path="/health" element={<HealthPage />} />
        <Route path="/health/test" element={<HealthTestPage />} />
        <Route
          path="/status"
          element={
            <RequireAuth>
              <StatusPage />
            </RequireAuth>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
