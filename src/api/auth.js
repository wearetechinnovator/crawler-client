import Cookies from 'js-cookie';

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
