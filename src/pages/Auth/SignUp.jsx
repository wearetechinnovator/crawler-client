import React, { useState } from 'react';
import Toast from '../../components/Toast';
import useToast from '../../hooks/useToast';
import { isNumber } from '../../helper/validators';

const SignUp = ({ navigate }) => {
  const [fullName, setFullName] = useState('');
  const [number, setNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { toast, showToast, hideToast } = useToast();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (fullName === '' || number === '' || password === '' || confirmPassword === '') {
      showToast({ message: 'Please fill all the fields', type: 'error' });
      return;
    }
    if (number.length < 10) {
      showToast({ message: 'Please enter a valid 10-digit phone number', type: 'error' });
      return;
    }
    if (password.length < 6) {
      showToast({ message: 'Password must be at least 6 characters long', type: 'error' });
      return;
    }
    if (password !== confirmPassword) {
      showToast({ message: 'Passwords do not match', type: 'error' });
      return;
    }

    showToast({ message: 'Account created successfully', type: 'success' });
    // Navigate to create property page after sign up
    navigate('/property/create');
  };

  // Dynamic strength bars based on password length
  const getPasswordStrength = () => {
    const len = password.length;
    if (len === 0) return 0;
    if (len < 6) return 1;
    if (len < 10) return 2;
    if (len < 14) return 3;
    return 4;
  };

  const strength = getPasswordStrength();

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
          <p className="text-body-sm text-on-surface-variant text-sm mt-1">Create your security perimeter.</p>
        </div>

        {/* Card Block */}
        <div className="w-full bg-surface-container border border-outline-variant rounded-xl shadow-2xl relative overflow-hidden">
          <div className="h-[2px] w-full bg-gradient-to-r from-secondary to-tertiary"></div>

          <form onSubmit={handleSubmit} className="p-8 flex flex-col gap-4">
            {/* Full Name Field */}
            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-semibold text-on-surface uppercase tracking-wider font-mono">Full Name</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-on-surface-variant text-[18px] select-none">person</span>
                <input
                  type="text"

                  placeholder="Ada Lovelace"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-surface border border-outline-variant rounded focus:outline-none focus:border-secondary text-sm font-mono text-on-surface transition-colors"
                />
              </div>
            </div>

            {/* Phone Number Field */}
            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-semibold text-on-surface uppercase tracking-wider font-mono">Phone Number</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-on-surface-variant text-[18px] select-none">phone</span>
                <input
                  type="text"

                  placeholder="Number"
                  value={number}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === '') {
                      setNumber('');
                      return;
                    }
                    if (val.length > 10 || !isNumber(val)) return;
                    setNumber(val);
                  }}
                  className="w-full pl-10 pr-4 py-2 bg-surface border border-outline-variant rounded focus:outline-none focus:border-secondary text-sm font-mono text-on-surface transition-colors"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-semibold text-on-surface uppercase tracking-wider font-mono">Password</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-on-surface-variant text-[18px] select-none">lock</span>
                <input
                  type={showPassword ? "text" : "password"}

                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2 bg-surface border border-outline-variant rounded focus:outline-none focus:border-secondary text-sm font-mono text-on-surface transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface cursor-pointer flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-[18px] select-none">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            {/* Confirm Password Field */}
            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-semibold text-on-surface uppercase tracking-wider font-mono">Confirm Password</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-on-surface-variant text-[18px] select-none">lock</span>
                <input
                  type={showConfirmPassword ? "text" : "password"}

                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2 bg-surface border border-outline-variant rounded focus:outline-none focus:border-secondary text-sm font-mono text-on-surface transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface cursor-pointer flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-[18px] select-none">
                    {showConfirmPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>




            {/* Submit Button */}
            <button
              type="submit"

              className={`w-full mt-2 py-2.5 rounded font-label-md text-label-md transition-all font-semibold select-none bg-secondary-container text-on-secondary-container hover:bg-secondary hover:text-on-secondary cursor-pointer glow-accent`}
            >
              Create Account
            </button>



          </form>
        </div>

        {/* Footer Link */}
        <p className="mt-6 text-xs text-on-surface-variant font-mono">
          Already have an account?{' '}
          <button
            onClick={() => navigate('/signin')}
            className="text-secondary hover:underline font-semibold cursor-pointer font-mono"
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
