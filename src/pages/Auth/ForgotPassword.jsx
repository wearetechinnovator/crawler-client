import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Mail } from 'lucide-react';
import { requestOtp } from '@/api/auth';
import { isValidEmail } from '@/helper/validators';
import './signin.css';
import '../../assets/css/forgot-password.css';

export default function ForgotPassword() {
    const { state } = useLocation();
    const userType = state?.userType === 'agent' ? 'agent' : 'admin';
    const [error, setError] = useState('');
    const [sending, setSending] = useState(false);
    const navigate = useNavigate();

    async function handleSubmit(event) {
        event.preventDefault();
        const input = event.currentTarget.elements.email;
        const email = input.value.trim();

        if (!isValidEmail(email)) {
            setError(email ? 'Enter a valid email address.' : 'Enter your email address.');
            input.focus();
            return;
        }

        try {
            setSending(true);
            setError('');
            await requestOtp(email, userType);
            navigate('/verify-otp', { state: { email, userType } });
        } catch (err) {
            setError(err.message);
        } finally {
            setSending(false);
        }
    }

    return (
        <div className="recovery-page">
            <Link to="/signin" state={{ userType }} className="mb-6 rounded-lg focus-visible:outline-2 focus-visible:outline-blue-600">
                <img src="/brand_full_logo.png" alt="Sign in" className="h-14" />
            </Link>
            <section aria-labelledby="recovery-title" className="recovery-card">
                <h1 id="recovery-title" className="signin-title mt-5 text-center">
                    Forgot <span>password?</span>
                </h1>
                <p className="mx-auto mt-3 max-w-xs text-center text-balance text-[15px] leading-6 text-slate-500">
                    Enter the email address you use to sign in as an {userType}.
                </p>
                <form className="signin-form" onSubmit={handleSubmit} noValidate>
                    <div>
                        <label htmlFor="email">Email address</label>
                        <div className="signin-field">
                            <Mail size={18} aria-hidden="true" />
                            <input
                                type="email"
                                id="email"
                                name="email"
                                defaultValue={state?.email || ''}
                                autoComplete="email"
                                placeholder="you@example.com"
                                required
                                aria-invalid={Boolean(error)}
                                aria-describedby={error ? 'email-error' : undefined}
                                readOnly={sending}
                                onChange={() => setError('')}
                            />
                        </div>
                        {error && <p id="email-error" role="alert" className="mt-2 text-sm text-red-400">{error}</p>}
                    </div>
                    <button type="submit" className="signin-submit" disabled={sending}>
                        {sending ? 'Sending code…' : 'Continue'} <ArrowRight size={18} aria-hidden="true" />
                    </button>
                </form>
                <Link to="/signin" state={{ userType }} className="mx-auto mt-7 flex w-fit items-center gap-2 rounded text-sm font-semibold text-slate-600 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600">
                    <ArrowLeft size={16} aria-hidden="true" /> Back to sign in
                </Link>
            </section>
        </div>
    );
}
