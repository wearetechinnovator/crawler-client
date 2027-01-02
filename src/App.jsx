import { Routes, Route } from "react-router-dom";
import React, { Suspense } from 'react';
import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";
const SignIn = React.lazy(() => import("./pages/Auth/SignIn"));
const SignUp = React.lazy(() => import("./pages/Auth/SignUp"));
const CreateProperty = React.lazy(() => import("./pages/Property/CreateProperty"));
const VerificationMethod = React.lazy(() => import("./pages/DataSource/VerificationMethod"));
const Dashboard = React.lazy(() => import("./pages/Dashboard/Dashboard"));
const PropertiesView = React.lazy(() => import("./pages/Property/PropertiesView"));
const PropertySetting = React.lazy(() => import("./pages/Property/PropertySetting"));
const ConsoleStreamView = React.lazy(() => import("./pages/Crawl/ConsoleStreamView"));
const Profile = React.lazy(() => import("./pages/Auth/Profile"));
const Embed = React.lazy(() => import("./pages/Embed/Embed"));
const Webhook = React.lazy(() => import("./pages/Webhooks/Webhook"));
const AddWebhook = React.lazy(() => import("./pages/Webhooks/AddWebhook"));
const Conversation = React.lazy(() => import("./pages/Conversation/Conversation"));
const DataSource = React.lazy(() => import("./pages/DataSource/DataSource"));
const NotFound = React.lazy(() => import("./pages/Notfound"));
const Agent = React.lazy(() => import("./pages/Agents/Agent"));
const ForgotPassword = React.lazy(() => import("./pages/Auth/ForgotPassword"));
const VerifyOtp = React.lazy(() => import("./pages/Auth/Otp"));
const ChangePassword = React.lazy(() => import("./pages/Auth/ChangePassword"));
const MasterSearch = React.lazy(()=>import("./pages/MasterSearch/MasterSearch"));
const Integration = React.lazy(()=>import("./pages/Integration/Integration"));
const LeadInbox = React.lazy(()=>import("./pages/Webhooks/LeadInbox"))


// Agent Pages;
const AgentDashboard = React.lazy(() => import("./pages/Agents/Dashboard/Dashboard"));
const AgentLogin = React.lazy(() => import("./pages/Agents/Auth/Login"));
const AgentProfile = React.lazy(() => import("./pages/Agents/Auth/Profile"));
const Workspace = React.lazy(() => import("./components/agent/Workspace"));
const AgentChat = React.lazy(() => import("./pages/Agents/Chat/AgentChat"));


function App() {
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
					<Route path="/forgot-password" element={<ForgotPassword />} />
					<Route path="/verify-otp" element={<VerifyOtp />} />
					<Route path="/change-password" element={<ChangePassword />} />
				</Route>

				<Route element={<ProtectedRoute />}>
					<Route path="/dashboard" element={<Dashboard />} />
					<Route path="/profile" element={<Profile />} />

					<Route path="/create-property" element={<CreateProperty />} />
					<Route path="/properties" element={<PropertiesView />} />
					<Route path="/property-setting/:id" element={<PropertySetting />} />

					<Route path="/embed-bot" element={<Embed />} />
					<Route path="/webhooks" element={<Webhook />} />
					<Route path="/webhook/lead-inbox/:id" element={<LeadInbox />} />
					<Route path="/webhook-add" element={<AddWebhook />} />
					<Route path="/webhook-edit/:id" element={<AddWebhook mode='edit' />} />
					<Route path="/crawl" element={<ConsoleStreamView />} />
					<Route path="/conversation" element={<Conversation />} />
					<Route path="/data-source" element={<DataSource />} />
					<Route path="/data-source/verification" element={<VerificationMethod />} />
					<Route path="/agents" element={<Agent />} />
					<Route path="/master-search" element={<MasterSearch />} />
					<Route path="/integration" element={<Integration />} />
				</Route>

				{/* <Route path="/agent/login" element={<AgentLogin />} /> */}
				<Route path="/agent" element={<Workspace />}>
					<Route index element={<AgentDashboard />} />
					<Route path="profile" element={<AgentProfile />} />
					<Route path="chat" element={<AgentChat />} />
				</Route>

				<Route path="*" element={<NotFound />} />
			</Routes>
		</Suspense>
	)
}

export default App;
