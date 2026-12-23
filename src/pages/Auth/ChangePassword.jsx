import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { setNewPassword } from '@/api/auth';
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, LockKeyhole } from 'lucide-react';
import './signin.css';
import '../../assets/css/forgot-password.css';

export default function ChangePassword() {
    const navigate = useNavigate();
    const { state } = useLocation();
    const { email, key, userType = 'admin' } = state || {};
    const [password, setPassword] = useState('');
    const [confirmation, setConfirmation] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmation, setShowConfirmation] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    if (!email || !key) return <Navigate to="/forgot-password" replace state={{ email, userType }} />;

    const minLength = userType === 'agent' ? 8 : 6;
    const tooLong = new TextEncoder().encode(password).length > 72;
    const valid = password.trim().length >= minLength && !tooLong;
    const matches = valid && password === confirmation;
    const mismatch = submitted && valid && !matches;

    async function handleSubmit(event) {
        event.preventDefault();
        if (saving) return;
        setSubmitted(true);
        const fields = event.currentTarget.elements;
        if (!valid) return fields.password.focus();
        if (!matches) return fields.confirmPassword.focus();

        setSaving(true);
        setError('');
        try {
            await setNewPassword(email, userType, key, password);
            navigate('/signin', { replace: true, state: { userType, passwordReset: true } });
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="recovery-page">
            <Link to="/signin" replace state={{ userType }} className="mb-6 rounded-lg focus-visible:outline-2 focus-visible:outline-blue-600">
                <img src="/brand_full_logo.png" alt="Sign in" className="h-14" />
            </Link>
            <section aria-labelledby="password-title" className="recovery-card">
                <h1 id="password-title" className="signin-title mt-3 text-center">
                    Set new <span>password</span>
                </h1>
                <p className="mt-3 text-center text-balance text-[15px] leading-6 text-slate-500">
                    Choose a password with at least {minLength} characters for your {userType} account.
                </p>

                <form className="signin-form" onSubmit={handleSubmit} onChange={() => { setSubmitted(false); setError(''); }} noValidate>
                    <div>
                        <label htmlFor="new-password">New password</label>
                        <div className="signin-field">
                            <LockKeyhole size={18} aria-hidden="true" />
                            <input
                                id="new-password"
                                name="password"
                                type={showPassword ? 'text' : 'password'}
                                autoComplete="new-password"
                                placeholder="New password"
                                required
                                minLength={minLength}
                                readOnly={saving}
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                aria-invalid={submitted && !valid}
                                aria-describedby={submitted && !valid ? 'password-error' : undefined}
                            />
                            <button
                                type="button"
                                aria-label={showPassword ? 'Hide new password' : 'Show new password'}
                                onClick={() => setShowPassword(!showPassword)}
                                className="grid h-full w-12 shrink-0 cursor-pointer place-items-center hover:text-blue-600 focus-visible:-outline-offset-4"
                            >
                                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                            </button>
                        </div>
                        {submitted && !valid && (
                            <p id="password-error" role="alert" className="mt-2 text-sm text-red-700">
                                {tooLong ? 'Use at most 72 bytes.' : `Use at least ${minLength} characters.`}
                            </p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="confirm-password">Confirm password</label>
                        <div className="signin-field">
                            <LockKeyhole size={18} aria-hidden="true" />
                            <input
                                id="confirm-password"
                                name="confirmPassword"
                                type={showConfirmation ? 'text' : 'password'}
                                autoComplete="new-password"
                                placeholder="Enter again"
                                required
                                value={confirmation}
                                readOnly={saving}
                                onChange={e => setConfirmation(e.target.value)}
                                aria-invalid={mismatch}
                                aria-describedby={mismatch || matches ? 'confirmation-feedback' : undefined}
                            />
                            <button
                                type="button"
                                aria-label={showConfirmation ? 'Hide confirm password' : 'Show confirm password'}
                                onClick={() => setShowConfirmation(!showConfirmation)}
                                className="grid h-full w-12 shrink-0 cursor-pointer place-items-center hover:text-blue-600 focus-visible:-outline-offset-4"
                            >
                                {showConfirmation ? <EyeOff size={19} /> : <Eye size={19} />}
                            </button>
                        </div>

                        {mismatch && (
                            <p id="confirmation-feedback" role="alert" className="mt-2 text-sm text-red-700">
                                {confirmation ? 'Passwords do not match.' : 'Confirm your new password.'}
                            </p>
                        )}
                        {matches && (
                            <p id="confirmation-feedback" role="status" className="mt-2 flex items-center gap-1.5 text-sm text-emerald-700">
                                <CheckCircle2 size={16} aria-hidden="true" /> Passwords match
                            </p>
                        )}
                    </div>

                    <button type="submit" className="signin-submit" disabled={saving}>
                        {saving ? 'Saving…' : 'Change password'} <ArrowRight size={18} aria-hidden="true" />
                    </button>
                    {error && (
                        <p role="alert" className="text-center text-sm text-red-700">
                            {error}{' '}
                            <Link replace to="/forgot-password" state={{ email, userType }} className="text-blue-700 underline">Start over</Link>
                        </p>
                    )}
                </form>
                <Link to="/signin" replace state={{ userType }} className="mx-auto mt-7 flex w-fit items-center gap-2 rounded text-sm font-semibold text-slate-600 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600">
                    <ArrowLeft size={16} aria-hidden="true" /> Back to sign in
                </Link>
            </section>
        </div>
    );
}
