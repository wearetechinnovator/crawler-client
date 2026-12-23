import Cookies from 'js-cookie';

async function postRecovery(userType, path, body) {
	const resource = userType === 'agent' ? 'agent' : 'users';
	const response = await fetch(`${import.meta.env.VITE_API_URL}/api/v1/${resource}/${path}`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(body)
	});

	const data = await response.json().catch(() => null);

	if (!response.ok || !data || data.err || data.success === false) {
		throw new Error(data?.err || data?.message || data?.msg || 'Unable to process your request. Please try again.');
	}

	return data;
}

export const requestOtp = (email, userType) => postRecovery(userType, 'forgot-pass', { email });

export async function verifyOtp(email, otp, userType) {
	const data = await postRecovery(userType, 'verify-otp', { email, otp });

	if (data.verified !== true || !data.key) {
		throw new Error('Unable to verify the code. Please try again.');
	}

	return data;
}

export const setNewPassword = (email, userType, key, password) =>
	postRecovery(userType, 'set-new-password', { email, key, new_password: password });

export const signIn = async (data) => {
	const URL = `${import.meta.env.VITE_API_URL}/api/v1/users/login`;
	const req = await fetch(URL, {
		method: 'POST',
		headers: {
			"Content-Type": 'application/json'
		},
		body: JSON.stringify(data)
	})
	const res = await req.json();

	return {
		status: req.status,
		res: res
	}
}

export const signInAgent = async (data) => {
	const req = await fetch(`${import.meta.env.VITE_API_URL}/api/v1/agent/login`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(data)
	});
	return { status: req.status, res: await req.json() };
}

export const signUp = async (data) => {
	const URL = `${import.meta.env.VITE_API_URL}/api/v1/users/signup`;
	const req = await fetch(URL, {
		method: 'POST',
		headers: {
			"Content-Type": 'application/json'
		},
		body: JSON.stringify(data)
	})
	const res = await req.json();

	return {
		status: req.status,
		res: res
	}
}


export const updatePass = async (securityData) => {
	const token = Cookies.get("crawlid");
	const URL = `${import.meta.env.VITE_API_URL}/api/v1/users/change-password`;
	const req = await fetch(URL, {
		method: 'PATCH',
		headers: {
			"Content-Type": 'application/json'
		},
		body: JSON.stringify({
			token,
			current_password: securityData.currentPass,
			new_password: securityData.newPass
		})
	})
	const res = await req.json();

	return {
		status: req.status,
		res: res
	}
}


export const checkToken = async () => {
	const token = Cookies.get("crawlid");
	const URL = `${import.meta.env.VITE_API_URL}/api/v1/users/check-token`;
	const req = await fetch(URL, {
		method: 'POST',
		headers: {
			"Content-Type": 'application/json'
		},
		body: JSON.stringify({ token })
	})
	const res = await req.json();

	return {
		status: req.status,
		res: res
	}
}
