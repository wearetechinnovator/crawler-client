import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
	ArrowRight, Eye, EyeOff, Headset, LockKeyhole,
	Mail, Phone, ShieldCheck,
} from 'lucide-react';
import Loader from '@/components/Loading';
import Toast from '@/components/Toast';
import { BRAND_NAME } from '@/helper/constants';
import { isNumber } from '@/helper/validators';
import useSignIn from '@/hooks/useSignIn';
import SignInBot from './SignInBot';
import './signin.css';

const roles = [
	{ value: 'admin', label: 'Admin', icon: ShieldCheck },
	{ value: 'agent', label: 'Agent', icon: Headset },
];

export default function SignIn() {
	const { role, changeRole, data, setData,
		loading, handleSubmit, toast, hideToast, signedIn
	} = useSignIn('admin');
	const [showPassword, setShowPassword] = useState(false);
	const isAgent = role === 'agent';
	const IdentifierIcon = isAgent ? Mail : Phone;

	if (signedIn) return <Navigate to="/agent" replace />;

	function updateIdentifier(event) {
		const value = event.target.value;
		if (!isAgent && value && (value.length > 10 || !isNumber(value))) return;
		setData({ ...data, [isAgent ? 'email' : 'phone']: value });
	}

	return (
		<main className="signin-page">
			<div className='w-full flex items-center justify-center'>
				<Link to="/" className="text-3xl">
					<img src='/brand_full_logo.png'
						alt={BRAND_NAME}
						className='h-15 inline'
					/>
				</Link>
			</div>

			<div className="signin">
				<section className="signin-panel w-full">
					<div className="w-full max-w-105 border border-gray-300 bg-white p-8 rounded-2xl">
						<h1 className="signin-title">Welcome <span>back</span></h1>
						<p className="mt-2 text-[15px] text-slate-500">Sign in to your workspace.</p>

						<form onSubmit={handleSubmit} className="signin-form">
							<fieldset disabled={loading}>
								<legend>Sign in as</legend>
								<div className="grid grid-cols-2 gap-3">
									{roles.map(({ value, label, icon: Icon }) => (
										<label className="signin-role" key={value}>
											<Icon size={21} aria-hidden="true" />
											{label}
											<input
												type="radio"
												name="role"
												value={value}
												checked={role === value}
												onChange={() => {
													changeRole(value);
													setShowPassword(false);
												}}
											/>
										</label>
									))}
								</div>
							</fieldset>

							<div>
								<label htmlFor="signin-identifier">{isAgent ? 'Email address' : 'Phone number'}</label>
								<div className="signin-field">
									<IdentifierIcon size={18} aria-hidden="true" />
									<input
										key={role}
										id="signin-identifier"
										name={isAgent ? 'email' : 'phone'}
										type={isAgent ? 'email' : 'tel'}
										inputMode={isAgent ? 'email' : 'numeric'}
										autoComplete="username"
										placeholder={isAgent ? 'Enter your email address' : 'Enter your phone number'}
										value={isAgent ? data.email : data.phone}
										onChange={updateIdentifier}
									/>
								</div>
							</div>

							<div>
								<label htmlFor="signin-password">Password</label>
								<div className="signin-field">
									<LockKeyhole size={18} aria-hidden="true" />
									<input
										id="signin-password"
										name="password"
										type={showPassword ? 'text' : 'password'}
										autoComplete="current-password"
										placeholder="Enter your password"
										value={data.password}
										onChange={e => setData({ ...data, password: e.target.value })}
									/>
									<button
										type="button"
										className="grid h-full w-12 cursor-pointer place-items-center hover:text-blue-600"
										aria-label={showPassword ? 'Hide password' : 'Show password'}
										onClick={() => setShowPassword(!showPassword)}
									>
										{showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
									</button>
								</div>
							</div>

							<button type="submit" className="signin-submit" disabled={loading}>
								Sign in {loading ? <Loader /> : <ArrowRight size={19} aria-hidden="true" />}
							</button>
						</form>

						<div className="mt-6 min-h-5 text-center text-sm text-slate-500">
							{!isAgent && (
								<p>Don't have an account?{' '}
									<Link to="/signup" className="font-semibold text-blue-700 hover:underline">Sign up</Link>
								</p>
							)}
						</div>
					</div>
				</section>

				<aside className="signin-art w-full">
					<SignInBot />
					<p>AI chatbots powered by<br />your content.</p>
				</aside>
			</div>

			<Toast {...toast} onClose={hideToast} />
		</main>
	);
}
