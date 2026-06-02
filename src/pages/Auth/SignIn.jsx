import React, { useState } from 'react';
import Toast from '../../components/Toast';
import useToast from '../../hooks/useToast';
import { isNumber } from '../../helper/validators';

const SignIn = ({ navigate }) => {
  const [data, setData] = useState({
    number: '',
    password: '',
  });
  const { toast, showToast, hideToast } = useToast()

  const handleSubmit = (e) => {
    e.preventDefault();
    if (data.number === '' || data.password === '') {
      showToast({ message: 'Please fill all the fields', type: 'error' })
      return
    }
    showToast({ message: 'Login successful', type: 'success' })
    navigate('/property/create');
  };

  return (
    <div className="min-h-screen bg-background text-on-background flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden cyber-grid">


      {/* Abstract glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-secondary-container/5 rounded-full blur-[100px] pointer-events-none"></div>

      {/* Auth Container */}
      <div className="w-full max-w-[420px] relative z-10 flex flex-col items-center">

        {/* Header Block */}
        <div
          onClick={() => navigate('/')}
          className="flex flex-col items-center mb-8 cursor-pointer group"
        >
          <div className="w-14 h-14 bg-surface-container border border-outline-variant rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-105 duration-200 shadow-[0_0_20px_rgba(0,68,235,0.15)]">
            <span className="material-symbols-outlined text-secondary text-[28px] select-none">shield</span>
          </div>
          <h2 className="font-headline-lg text-headline-lg text-on-surface font-bold tracking-tight">VulneraScan</h2>
          <p className="text-body-sm text-on-surface-variant text-sm mt-1">Secure access to your environment</p>
        </div>

        {/* Card Block */}
        <div className="w-full bg-surface-container border border-outline-variant rounded-xl shadow-2xl relative overflow-hidden">
          {/* Top border glowing gradient band */}
          <div className="h-[2px] w-full bg-gradient-to-r from-secondary to-tertiary"></div>

          <form onSubmit={handleSubmit} className="p-8 flex flex-col gap-5">
            {/* Email Field */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-semibold text-on-surface uppercase tracking-wider font-mono">Phone Number</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-on-surface-variant text-[18px] select-none">phone</span>
                <input
                  type="text"

                  placeholder="Number"
                  value={data.number}
                  onChange={(e) => {
                    const number = e.target.value;
                    if (number.length >= 10 || !isNumber(number)) return;
                    setData({ ...data, number: number })
                  }}
                  className="w-full pl-10 pr-4 py-2.5 bg-surface border border-outline-variant rounded focus:outline-none focus:border-secondary text-sm font-mono text-on-surface transition-colors"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center">
                <label className="text-[12px] font-semibold text-on-surface uppercase tracking-wider font-mono">Password</label>
                <button type="button" className="text-[11px] font-mono text-secondary hover:underline cursor-pointer">Forgot?</button>
              </div>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-on-surface-variant text-[18px] select-none">key</span>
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
              className="w-full mt-2 bg-secondary-container text-on-secondary-container hover:bg-secondary hover:text-on-secondary transition-all py-2.5 rounded font-label-md text-label-md cursor-pointer glow-accent font-semibold"
            >
              Sign In
            </button>


          </form>
        </div>

        {/* Footer Link */}
        <p className="mt-6 text-xs text-on-surface-variant font-mono">
          Don't have an account?{' '}
          <button
            onClick={() => navigate('/signup')}
            className="text-secondary hover:underline font-semibold cursor-pointer"
          >
            Sign Up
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

export default SignIn;
