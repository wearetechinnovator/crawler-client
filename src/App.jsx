import React, { useState, useEffect } from 'react';
import TopNavBar from './components/TopNavBar';
import LandingPage from './pages/LandingPage/LandingPage';
import Footer from './components/Footer';
import SignIn from './pages/Auth/SignIn';
import SignUp from './pages/Auth/SignUp';
import CreateProperty from './pages/Property/CreateProperty';
import VerificationMethod from './pages/Property/VerificationMethod';
import Dashboard from './pages/Dashboard/Dashboard';
import PropertiesView from './components/PropertiesView';
import EmbedBotView from './components/EmbedBotView';
import ApiEventsView from './components/ApiEventsView';
import ConsoleStreamView from './components/ConsoleStreamView';
import AnalyticsView from './components/AnalyticsView';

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
  const renderRoute = () => {
    if (currentPath === '/signin') {
      return <SignIn navigate={navigate} />;
    }
    if (currentPath === '/signup') {
      return <SignUp navigate={navigate} />;
    }
    if (currentPath === '/property/create') {
      return (
        <CreateProperty
          navigate={navigate}
          onCreateProperty={(domain) => setCustomDomain(domain)}
        />
      );
    }
    if (currentPath === '/property/verify') {
      return (
        <VerificationMethod
          navigate={navigate}
          domain={customDomain}
          onCreateProperty={(domain) => setCustomDomain(domain)}
        />
      );
    }
    if (currentPath === '/dashboard') {
      return (
        <Dashboard
          navigate={navigate}
          domain={customDomain}
          activeTab="dashboard"
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode(!darkMode)}
        />
      );
    }
    if (currentPath === '/properties') {
      return (
        <Dashboard
          navigate={navigate}
          domain={customDomain}
          activeTab="properties"
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode(!darkMode)}
        >
          <PropertiesView navigate={navigate} customDomain={customDomain} />
        </Dashboard>
      );
    }
    if (currentPath === '/api') {
      return (
        <Dashboard
          navigate={navigate}
          domain={customDomain}
          activeTab="api"
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode(!darkMode)}
        >
          <ApiEventsView />
        </Dashboard>
      );
    }
    if (currentPath === '/logs') {
      return (
        <Dashboard
          navigate={navigate}
          domain={customDomain}
          activeTab="logs"
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode(!darkMode)}
        >
          <ConsoleStreamView />
        </Dashboard>
      );
    }
    if (currentPath === '/embed') {
      return (
        <Dashboard
          navigate={navigate}
          domain={customDomain}
          activeTab="embed"
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode(!darkMode)}
        >
          <EmbedBotView domain={customDomain} />
        </Dashboard>
      );
    }
    if (currentPath === '/analytics') {
      return (
        <Dashboard
          navigate={navigate}
          domain={customDomain}
          activeTab="analytics"
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode(!darkMode)}
        >
          <AnalyticsView />
        </Dashboard>
      );
    }

    // Default Home / Landing Page layout
    return (
      <>
        <TopNavBar
          onGetStartedClick={handleGetStarted}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode(!darkMode)}
          navigate={navigate}
        />
        <LandingPage navigate={navigate} customDomain={customDomain} />
        <Footer />
      </>
    );
  };

  return <>{renderRoute()}</>;
}

export default App;
