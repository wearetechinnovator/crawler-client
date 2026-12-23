import { useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { requestOtp, verifyOtp } from '@/api/auth';
import './signin.css';
import '../../assets/css/forgot-password.css';

const emptyCode = Array(6).fill('');

export default function Otp() {
    const navigate = useNavigate();
    const { state } = useLocation();
    const { email, userType = 'admin' } = state || {};
    const inputs = useRef([]);
    const [digits, setDigits] = useState(emptyCode);
    const [error, setError] = useState('');
    const [status, setStatus] = useState('idle');
    const busy = status === 'verifying' || status === 'sending';

    if (!email) return <Navigate to="/forgot-password" replace state={{ userType }} />;

    function enterDigits(index, value) {
        if (busy || !/^\d{0,6}$/.test(value)) return;
        const start = value.length === 6 ? 0 : index;
        const next = [...digits];
        if (!value) next[start] = '';
        for (let i = 0; i < value.length && start + i < 6; i++) {
            next[start + i] = value[i];
        }
        setDigits(next);
        setError('');
        setStatus('idle');
        inputs.current[Math.min(start + value.length, 5)].select();
    }

    function handleKey(event, index) {
        if (event.key === 'Backspace' && !digits[index] && index > 0) {
            event.preventDefault();
            enterDigits(index - 1, '');
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            inputs.current[index + (event.key === 'ArrowLeft' ? -1 : 1)]?.select();
        }
    }

    async function handleSubmit(event) {
        event.preventDefault();
        if (busy) return;
        const missing = digits.indexOf('');
        if (missing !== -1) {
            setError('Enter all 6 digits.');
            inputs.current[missing].focus();
            return;
        }

        setStatus('verifying');
        setError('');

        try {
            const { key } = await verifyOtp(email, digits.join(''), userType);
            navigate('/change-password', { replace: true, state: { email, userType, key } });
        } catch (err) {
            setStatus('idle');
            setError(err.message);
            inputs.current[0]?.select();
        }
    }

    async function resend() {
        setStatus('sending');
        setError('');
        try {
            await requestOtp(email, userType);
            setDigits(emptyCode);
            setStatus('sent');
            inputs.current[0]?.focus();
        } catch (err) {
            setStatus('idle');
            setError(err.message);
        }
    }

    return (
        <div className="recovery-page">
            <Link to="/signin" state={{ userType }} className="mb-6 rounded-lg focus-visible:outline-2 focus-visible:outline-blue-600">
                <img src="/brand_full_logo.png" alt="Sign in" className="h-14" />
            </Link>
            <section aria-labelledby="otp-title" className="recovery-card text-center">
                <h1 id="otp-title" className="signin-title mt-4">Check your <span>email</span></h1>
                <p className="mt-3 text-[15px] leading-6 text-slate-500">
                    Enter the 6-digit code for your {userType} account sent to
                    <strong className="block wrap-anywhere font-semibold text-slate-800">{email}</strong>
                </p>
                <form className="signin-form" onSubmit={handleSubmit}>
                    <fieldset aria-describedby={error ? 'otp-error' : 'otp-hint'}>
                        <legend className="sr-only">Verification code</legend>
                        <div className="otp-digits">
                            {digits.map((digit, index) => (
                                <input
                                    key={index}
                                    ref={node => { inputs.current[index] = node; }}
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={index === 0 ? 6 : 1}
                                    autoComplete={index === 0 ? 'one-time-code' : 'off'}
                                    autoFocus={index === 0}
                                    aria-label={`Digit ${index + 1} of 6`}
                                    readOnly={busy}
                                    value={digit}
                                    onFocus={e => e.target.select()}
                                    onClick={e => e.target.select()}
                                    onKeyDown={e => handleKey(e, index)}
                                    onChange={e => enterDigits(index, e.target.value)}
                                    onPaste={e => {
                                        e.preventDefault();
                                        enterDigits(index, e.clipboardData.getData('text').replace(/[\s-]/g, ''));
                                    }}
                                />
                            ))}
                        </div>
                        {error ? <p id="otp-error" role="alert" className="mt-3 text-sm text-red-700">{error}</p> : (
                            <p id="otp-hint" role="status" className="mt-3 text-sm font-normal text-slate-500">
                                {status === 'sent' ? 'A new code was sent to your email.' : 'The code expires in 5 minutes.'}
                            </p>
                        )}
                    </fieldset>
                    <button type="submit" disabled={busy} className="signin-submit">
                        {status === 'verifying' ? 'Verifying…' : 'Verify code'} <ArrowRight size={18} aria-hidden="true" />
                    </button>
                </form>
                <p className="mt-6 text-sm text-slate-600">
                    Didn’t get a code?{' '}
                    <button type="button" onClick={resend} disabled={busy} className="cursor-pointer font-semibold text-blue-700 hover:underline disabled:opacity-60">
                        {status === 'sending' ? 'Sending…' : 'Resend code'}
                    </button>
                </p>
                <Link to="/forgot-password" state={{ email, userType }} replace className="mx-auto mt-6 flex w-fit items-center gap-2 rounded text-sm font-semibold text-slate-600 hover:text-blue-700">
                    <ArrowLeft size={16} aria-hidden="true" /> Change email
                </Link>
            </section>
        </div>
    );
}
