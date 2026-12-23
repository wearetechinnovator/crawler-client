import { useState, useSyncExternalStore } from 'react';
import { useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import { signIn, signInAgent } from '@/api/auth';
import { isValidEmail } from '@/helper/validators';
import useToast from './useToast';

// Recheck a login tab when returning from another tab or the browser's back cache.
function subscribeToSession(check) {
	window.cookieStore?.addEventListener('change', check);
	window.addEventListener('focus', check);
	window.addEventListener('pageshow', check);

	return () => {
		window.cookieStore?.removeEventListener('change', check);
		window.removeEventListener('focus', check);
		window.removeEventListener('pageshow', check);
	};
}

const hasAgentSession = () => Boolean(Cookies.get('agent_token'));
const skipSessionCheck = () => () => {};

const emptyCredentials = { email: '', password: '' };

export default function useSignIn(initialRole) {
	const navigate = useNavigate();
	const [role, setRole] = useState(initialRole);
	const [data, setData] = useState(emptyCredentials);
	const [loading, setLoading] = useState(false);
	const { toast, showToast, hideToast } = useToast();
	const isAgent = role === 'agent';
	const signedIn = useSyncExternalStore(isAgent ? subscribeToSession : skipSessionCheck, hasAgentSession);

	function changeRole(nextRole) {
		setRole(nextRole);
		setData(emptyCredentials);
		hideToast();
	}

	async function handleSubmit(event) {
		event.preventDefault();
		const email = data.email.trim();
		if (!email || !data.password) {
			showToast({ message: 'Please fill all the fields', type: 'error' });
			return;
		}
		if (!isValidEmail(email)) {
			showToast({ message: 'Please enter a valid email address.', type: 'error' });
			return;
		}

		try {
			setLoading(true);
			const login = isAgent ? signInAgent : signIn;
			const { status, res } = await login({ email, password: data.password });
			if (status !== 200) {
				showToast({ message: res.err, type: 'error' });
				return;
			}

			if (isAgent) {
				Cookies.set('agent_token', res.data.token);
				navigate('/agent', { replace: true });
			} else {
				Cookies.set('crawlid', res.data.token);
				navigate(res.data.properties_count > 0 ? '/dashboard' : '/create-property');
			}
		} catch {
			showToast({ message: 'Something went wrong', type: 'error' });
		} finally {
			setLoading(false);
		}
	}

	return { role, changeRole, data, setData, loading, handleSubmit, toast, hideToast, signedIn: isAgent && signedIn };
}
