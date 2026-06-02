import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import React, { useState, useEffect, Suspense } from 'react';
import TopNavBar from './components/TopNavBar';
import LandingPage from './pages/LandingPage/LandingPage';
import Footer from './components/Footer';
const SignIn = React.lazy(() => import("./pages/Auth/SignIn"));
const SignUp = React.lazy(() => import("./pages/Auth/SignUp"));
const CreateProperty = React.lazy(() => import("./pages/Property/CreateProperty"));
const VerificationMethod = React.lazy(() => import("./pages/Property/VerificationMethod"));
const Dashboard = React.lazy(() => import("./pages/Dashboard/Dashboard"));
const PropertiesView = React.lazy(() => import("./components/PropertiesView"));
const EmbedBotView = React.lazy(() => import("./components/EmbedBotView"));
const ApiEventsView = React.lazy(() => import("./components/ApiEventsView"));
const ConsoleStreamView = React.lazy(() => import("./components/ConsoleStreamView"));
const AnalyticsView = React.lazy(() => import("./components/AnalyticsView"));



function App() {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved !== null ? JSON.parse(saved) : true;
  });
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  const [customDomain, setCustomDomain] = useState(null);

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Sync pushstate history events
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (path) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
  };

  const handleGetStarted = () => {
    navigate('/signup');
  };

  // State-based router views
  return (
    <Suspense fallback={<div className="grid place-items-center w-full min-h-screen">
      <div className="flex flex-row gap-2">
        <div className="w-4 h-4 rounded-full bg-blue-700 animate-bounce"></div>
        <div className="w-4 h-4 rounded-full bg-blue-700 animate-bounce [animation-delay:-.3s]"></div>
        <div className="w-4 h-4 rounded-full bg-blue-700 animate-bounce [animation-delay:-.5s]"></div>
      </div>
    </div>}>
      <Routes>
        <Route path="/" element={<SignIn />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/create-property" element={<CreateProperty />} />
        <Route path="/verification-method" element={<VerificationMethod />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/properties" element={<PropertiesView />} />
        <Route path="/embed-bot" element={<EmbedBotView />} />
        <Route path="/api-events" element={<ApiEventsView />} />
        <Route path="/console-stream" element={<ConsoleStreamView />} />
        <Route path="/analytics" element={<AnalyticsView />} />
      </Routes>
    </Suspense>
  )
}

export default App;
