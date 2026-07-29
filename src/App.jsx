import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import React, { useState, useEffect, Suspense } from 'react';
import TopNavBar from './components/TopNavBar';
import LandingPage from './pages/LandingPage/LandingPage';
import Footer from './components/Footer';
import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";
const SignIn = React.lazy(() => import("./pages/Auth/SignIn"));
const SignUp = React.lazy(() => import("./pages/Auth/SignUp"));
const CreateProperty = React.lazy(() => import("./pages/Property/CreateProperty"));
const VerificationMethod = React.lazy(() => import("./pages/Property/VerificationMethod"));
const Dashboard = React.lazy(() => import("./pages/Dashboard/Dashboard"));
const PropertiesView = React.lazy(() => import("./pages/Property/PropertiesView"));
const PropertySetting = React.lazy(() => import("./pages/Property/PropertySetting"));
const EmbedBotView = React.lazy(() => import("./components/EmbedBotView"));
const ApiEventsView = React.lazy(() => import("./components/ApiEventsView"));
const ConsoleStreamView = React.lazy(() => import("./pages/Crawl/ConsoleStreamView"));
const AnalyticsView = React.lazy(() => import("./components/AnalyticsView"));
const Profile = React.lazy(() => import("./pages/Auth/Profile"));
const Embed = React.lazy(() => import("./pages/Embed/Embed"));
const Webhook = React.lazy(() => import("./pages/Webhooks/Webhook"));
const AddWebhook = React.lazy(() => import("./pages/Webhooks/AddWebhook"));
const Conversation = React.lazy(() => import("./pages/Conversation/Conversation"));



function App() {
  // const [darkMode, setDarkMode] = useState(() => {
  //   const saved = localStorage.getItem('darkMode');
  //   return saved !== null ? JSON.parse(saved) : true;
  // });
  const [darkMode, setDarkMode] = useState(false)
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


  return (
    <Suspense fallback={<div className="grid place-items-center w-full min-h-screen">
      <div className="flex flex-row gap-2">
        <div className="w-4 h-4 rounded-full bg-blue-700 animate-bounce"></div>
        <div className="w-4 h-4 rounded-full bg-blue-700 animate-bounce [animation-delay:-.3s]"></div>
        <div className="w-4 h-4 rounded-full bg-blue-700 animate-bounce [animation-delay:-.5s]"></div>
      </div>
    </div>}>
      <Routes>
        <Route element={<PublicRoute />}>
          <Route path="/" element={<SignIn />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
        </Route>


        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />


          <Route path="/create-property" element={<CreateProperty />} />
          <Route path="/properties" element={<PropertiesView />} />
          <Route path="/property-setting/:id" element={<PropertySetting />} />

          <Route path="/verification-method" element={<VerificationMethod />} />
          <Route path="/embed-bot" element={<Embed />} />
          <Route path="/webhooks" element={<Webhook />} />
          <Route path="/webhook-add" element={<AddWebhook />} />
          <Route path="/webhook-edit/:id" element={<AddWebhook mode='edit' />} />
          <Route path="/crawl" element={<ConsoleStreamView />} />
          <Route path="/conversation" element={<Conversation />} />
        </Route>
      </Routes>
    </Suspense>
  )
}

export default App;
