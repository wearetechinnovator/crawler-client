import Cookies from 'js-cookie';

const token = Cookies.get("crawlid");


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
