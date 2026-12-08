import React, { useState } from 'react';
import Toast from '@/components/Toast';
import useToast from '@/hooks/useToast';
import { useNavigate } from 'react-router-dom';
import Loader from '@/components/Loading';
import { BRAND_NAME } from '@/helper/constants';
import { MdEmail, MdLock } from 'react-icons/md';
import Cookies from 'js-cookie';
import { io } from "socket.io-client";



const SignIn = () => {
	const navigate = useNavigate();
	const [data, setData] = useState({
		email: '',
		password: '',
	});
	const { toast, showToast, hideToast } = useToast();
	const [loading, setLoading] = useState(false);



	const handleSubmit = async (e) => {
		e.preventDefault();
		if (data.email === '' || data.password === '') {
			showToast({ message: 'Please fill all the fields', type: 'error' })
			return
		}

		try {
			setLoading(true);
			const URL = `${import.meta.env.VITE_API_URL}/api/v1/agent/login`;
			const req = await fetch(URL, {
				method: 'POST',
				headers: {
					"Content-Type": 'application/json'
				},
				body: JSON.stringify(data)
			})
			const res = await req.json();
			if (req.status !== 200) {
				showToast({ message: res.err, type: 'error' })
				return
			}
			
			Cookies.set("agent_token", res.data.token);
			
			console.log(res.agent);
			const socket = io(import.meta.env.VITE_API_URL, {
				// auth: {
				// 	token: res.data.token
				// }
			});

			socket.on("connect", () => {
				console.log("Agent connected:", socket.id);
				socket.emit("agent_join", res.agent._id);
			});

			socket.on("connect_error", (err) => {
				console.error("Socket connection error:", err.message);
			});


			navigate("/agent");

		} catch (err) {
			showToast({ message: "Something went wrong", type: 'error' })
			return;
		} finally {
			setLoading(false);
		}
	};



	return (
		<div className="min-h-screen bg-background text-on-background flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden cyber-grid">
			{/* Abstract glow */}
			<div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-150 h-150 bg-secondary-container/5 rounded-full blur-[100px] pointer-events-none"></div>

			{/* Auth Container */}
			<div className="w-full max-w-105 relative z-10 flex flex-col items-center">
				<div onClick={() => navigate('/')}
					className="flex flex-col items-center mb-8 cursor-pointer group"
				>
					<h2 className="font-headline-lg text-headline-lg text-on-surface font-bold tracking-tight">{BRAND_NAME}</h2>
					<p className="text-body-sm text-on-surface-variant text-sm mt-1">
						Agent Panel
					</p>
				</div>

				{/* Card Block */}
				<div className="w-full bg-surface-container border border-outline-variant rounded-xl shadow-2xl relative overflow-hidden">
					<form onSubmit={handleSubmit} className="p-8 flex flex-col gap-5">
						{/* Email Field */}
						<div className="flex flex-col gap-1.5">
							<label className="text-[12px] font-semibold text-on-surface uppercase tracking-wider font-mono">Email</label>
							<div className="relative">
								<span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
									<MdEmail size={20} />
								</span>
								<input
									type="email"
									placeholder="Email"
									value={data.email}
									onChange={(e) => {
										const email = e.target.value;
										if (email === '') {
											setData({ ...data, email: '' });
											return;
										}
										setData({ ...data, email: email });
									}}
									className="w-full pl-10 pr-4 py-2.5 bg-surface border border-outline-variant rounded focus:outline-none focus:border-secondary text-sm font-mono text-on-surface transition-colors"
								/>
							</div>
						</div>

						{/* Password Field */}
						<div className="flex flex-col gap-1.5">
							<div className="flex justify-between items-center">
								<label className="text-[12px] font-semibold text-on-surface uppercase tracking-wider font-mono">
									Password
								</label>
							</div>
							<div className="relative">
								<span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
									<MdLock size={20} />
								</span>
								<input
									type="password"
									placeholder="••••••••"
									value={data.password}
									onChange={(e) => setData({ ...data, password: e.target.value })}
									className="w-full pl-10 pr-4 py-2.5 bg-surface border border-outline-variant rounded focus:outline-none focus:border-secondary text-sm font-mono text-on-surface transition-colors"
								/>
							</div>
						</div>

						{/* Submit Button */}
						<button
							type="submit"
							className="w-full mt-2 bg-secondary-container text-on-secondary-container transition-all py-2.5 rounded font-label-md text-label-md cursor-pointer glow-accent font-semibold flex items-center justify-center gap-3"
						>
							{loading && <Loader />} Log In
						</button>
					</form>
				</div>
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

export default SignIn;
