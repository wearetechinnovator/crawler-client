import React, { useState } from 'react';
import Toast from '../../components/Toast';
import useToast from '../../hooks/useToast';
import { isNumber, isValidEmail } from '../../helper/validators';
import { Link, useNavigate } from 'react-router-dom';
import Loader from '../../components/Loading';
import { signUp } from '@/api/auth';
import { BRAND_NAME } from '@/helper/constants';
import { MdMail, MdMailOutline } from 'react-icons/md';
import { BsPerson } from 'react-icons/bs';
import { BiLock, BiPhone } from 'react-icons/bi';
import { LuEye, LuEyeClosed } from 'react-icons/lu';



const SignUp = () => {
	const navigate = useNavigate();
	const [data, setData] = useState({
		name: '', phone: '', password: '', confirm_password: '', email: ''
	})
	const [showPassword, setShowPassword] = useState(false);
	const [showConfirmPassword, setShowConfirmPassword] = useState(false);
	const { toast, showToast, hideToast } = useToast();
	const [loading, setLoading] = useState(false);




	const handleSubmit = async (e) => {
		e.preventDefault();

		const validate = [
			{ field: data.name, err: "FullName can't be blank." },
			{ field: data.phone, err: "Phone Number can't be blank." },
			{ field: data.password, err: "Password can't be blank." },
			{ field: data.confirm_password, err: "Please confirm your password." },
			{ field: data.email, err: "Email can't be blank." }
		]

		for (let f of validate) {
			if (f.field === "" || f.field === null) {
				showToast({ message: f.err, type: 'error' });
				return;
			}
		}

		if (data.phone.length < 10) {
			showToast({ message: 'Please enter a valid 10-digit phone number', type: 'error' });
			return;
		}
		if (data.password.length < 6) {
			showToast({ message: 'Password must be at least 6 characters long', type: 'error' });
			return;
		}
		if (data.password !== data.confirm_password) {
			showToast({ message: 'Passwords do not match', type: 'error' });
			return;
		}
		if (!isValidEmail(data.email)) {
			showToast({ message: 'Invalid email.', type: 'error' });
			return;
		}

		try {
			setLoading(true);

			const { status, res } = await signUp(data);
			if (status !== 201) {
				showToast({ message: res.err, type: 'error' })
				return;
			}

			showToast({ message: 'Login successful', type: 'success' })
			clearData();
			navigate('/signin');

			return;
		} catch (err) {
			return showToast({ message: 'Something went wrong', type: 'error' })
		} finally {
			setLoading(false);
		}
	};



	const clearData = () => {
		setData({
			name: '', phone: '', password: '',
			confirm_password: ''
		})
	}

	return (
		<div className="min-h-screen bg-background text-on-background flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden cyber-grid">
			{/* Abstract glow */}
			<div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-150 h-150 bg-secondary-container/5 rounded-full blur-[100px] pointer-events-none"></div>

			{/* Auth Container */}
			<div className="w-full max-w-105 relative z-10 flex flex-col items-center">

				{/* Header Block */}
				<div
					onClick={() => navigate('/')}
					className="flex flex-col items-center mb-8 cursor-pointer group"
				>
					<h2 className="font-headline-lg text-headline-lg text-on-surface font-bold tracking-tight">
						<Link to="/" className="text-3xl">
							<img src='/brand_full_logo.png'
								alt={BRAND_NAME}
								className='h-15 inline'
							/>
						</Link>
					</h2>
					<p className="text-body-sm text-on-surface-variant text-sm mt-1">
						AI Chatbots Powered by Your Content
					</p>
				</div>

				{/* Card Block */}
				<div className="w-full bg-surface-container border border-outline-variant rounded-xl shadow-2xl relative overflow-hidden">
					<h1 className='text-center mt-2 text-2xl font-bold'>Sign Up</h1>
					<form onSubmit={handleSubmit} className="p-8 flex flex-col gap-4">
						{/* Full Name Field */}
						<div className="flex flex-col gap-1">
							<label className="text-[11px] font-semibold text-on-surface uppercase tracking-wider font-mono">
								Full Name
							</label>
							<div className="relative">
								<BsPerson className="absolute left-3 top-1/2 -translate-y-1/2 text-[18px]" />
								<input
									type="text"
									placeholder="Ada Lovelace"
									value={data.name}
									onChange={(e) => setData({ ...data, name: e.target.value })}
									className="w-full pl-10 pr-4 py-2 bg-surface border border-outline-variant
									rounded focus:outline-none focus:border-secondary text-sm font-mono
									text-on-surface transition-colors"
								/>
							</div>
						</div>

						<div className="flex flex-col gap-1">
							<label className="text-[11px] font-semibold text-on-surface uppercase tracking-wider font-mono">
								Email
							</label>
							<div className="relative">
								<MdMailOutline className="absolute left-3 top-1/2 -translate-y-1/2 text-[18px]" />
								<input
									type="email"
									placeholder="email@domain.com"
									value={data.email}
									onChange={(e) => setData({ ...data, email: e.target.value })}
									className="w-full pl-10 pr-4 py-2 bg-surface border border-outline-variant 
									rounded focus:outline-none focus:border-secondary text-sm font-mono 
									text-on-surface transition-colors"
								/>
							</div>
						</div>

						{/* Phone Number Field */}
						<div className="flex flex-col gap-1">
							<label className="text-[11px] font-semibold text-on-surface uppercase tracking-wider font-mono">
								Phone Number
							</label>
							<div className="relative">
								<BiPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-[18px]"/>
								<input
									type="text"
									placeholder="Number"
									value={data.phone}
									onChange={(e) => {
										const val = e.target.value;
										if (val === '') {
											setData({ ...data, phone: val });
											return;
										}
										if (val.length > 10 || !isNumber(val)) return;
										setData({ ...data, phone: val });
									}}
									className="w-full pl-10 pr-4 py-2 bg-surface border border-outline-variant
									rounded focus:outline-none focus:border-secondary text-sm font-mono 
									text-on-surface transition-colors"
								/>
							</div>
						</div>

						{/* Password Field */}
						<div className="flex flex-col gap-1">
							<label className="text-[11px] font-semibold text-on-surface uppercase tracking-wider font-mono">Password</label>
							<div className="relative">
								<BiLock className='absolute left-3 top-1/2 -translate-y-1/2 text-[18px]'/>
								<input
									type={showPassword ? "text" : "password"}
									placeholder="••••••••"
									value={data.password}
									onChange={(e) => setData({ ...data, password: e.target.value })}
									className="w-full pl-10 pr-10 py-2 bg-surface border border-outline-variant
									 rounded focus:outline-none focus:border-secondary text-sm font-mono 
									 text-on-surface transition-colors"
								/>
								<button
									type="button"
									onClick={() => setShowPassword(!showPassword)}
									className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant
									hover:text-on-surface cursor-pointer flex items-center justify-center"
								>
									<span className="text-[18px]">
										{showConfirmPassword ? <LuEyeClosed/> : <LuEye/>}
									</span>
								</button>
							</div>
						</div>

						{/* Confirm Password Field */}
						<div className="flex flex-col gap-1">
							<label className="text-[11px] font-semibold text-on-surface uppercase tracking-wider font-mono">Confirm Password</label>
							<div className="relative">
								<BiLock className='absolute left-3 top-1/2 -translate-y-1/2 text-[18px]'/>
								<input
									type={showConfirmPassword ? "text" : "password"}
									placeholder="••••••••"
									value={data.confirm_password}
									onChange={(e) => setData({ ...data, confirm_password: e.target.value })}
									className="w-full pl-10 pr-10 py-2 bg-surface border border-outline-variant rounded focus:outline-none focus:border-secondary text-sm font-mono text-on-surface transition-colors"
								/>
								<button
									type="button"
									onClick={() => setShowConfirmPassword(!showConfirmPassword)}
									className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface cursor-pointer flex items-center justify-center"
								>
									<span className="text-[18px]">
										{showConfirmPassword ? <LuEyeClosed/> : <LuEye/>}
									</span>
								</button>
							</div>
						</div>

						{/* Submit Button */}
						<button
							type="submit"
							className={`w-full mt-2 py-2.5 rounded font-label-md text-label-md transition-all font-semibold bg-secondary-container text-on-secondary-container flex items-center justify-center gap-3 cursor-pointer glow-accent`}
						>
							{loading && <Loader />} Create Account
						</button>
					</form>
				</div>

				{/* Footer Link */}
				<p className="mt-6 text-xs text-on-surface-variant">
					Already have an account?{' '}
					<button
						onClick={() => navigate('/signin')}
						className="text-blue-500 hover:underline font-semibold cursor-pointer"
					>
						Log In
					</button>
				</p>

			</div>

			<Toast
				message={toast.message}
				type={toast.type}
				isVisible={toast.isVisible}
				onClose={hideToast}
			/>
		</div>
	);
};

export default SignUp;
