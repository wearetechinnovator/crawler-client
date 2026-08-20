import Cookies from 'js-cookie';

const token = Cookies.get("crawlid");

export const saveHook = async (propertyId, data) => {
    const URL = `${import.meta.env.VITE_API_URL}/api/v1/web-hook/add-hook`;
    const req = await fetch(URL, {
        method: 'POST',
        headers: {
            "Content-Type": 'application/json'
        },
        body: JSON.stringify({
            token,
            propertyId,
            ...data
        })
    })
    const res = await req.json();

    return {
        status: req.status,
        res: res
    }
}

export const updateHook = async (propertyId, data, id) => {
    const URL = `${import.meta.env.VITE_API_URL}/api/v1/web-hook/update-hook`;
    const req = await fetch(URL, {
        method: 'PATCH',
        headers: {
            "Content-Type": 'application/json'
        },
        body: JSON.stringify({
            token,
            propertyId,
            ...data,
            id
        })
    })
    const res = await req.json();

    return {
        status: req.status,
        res: res
    }
}

export const getHook = async (id) => {
    const URL = `${import.meta.env.VITE_API_URL}/api/v1/web-hook/get-hook/${id}`;
    const req = await fetch(URL, {
        headers: {
            "x-crawler": token
        }
    })
    const res = await req.json();

    return {
        status: req.status,
        res: res
    }
}

export const getAllHook = async (propertyId) => {
    const URL = `${import.meta.env.VITE_API_URL}/api/v1/web-hook/get-all-hook`;
    const req = await fetch(URL, {
        method: 'POST',
        headers: {
            "Content-Type": 'application/json'
        },
        body: JSON.stringify({
            token,
            propertyId
        })
    })
    const res = await req.json();

    return {
        status: req.status,
        res: res
    }
}

export const getLogs = async (propertyId) => {
    const URL = `${import.meta.env.VITE_API_URL}/api/v1/web-hook/get-logs?propertyId=${propertyId}`;
    const req = await fetch(URL, {
        headers: {
            "Content-Type": 'application/json',
            "x-crawler": token
        }
    })
    const res = await req.json();

    return {
        status: req.status,
        res: res
    }
}

export const getReport = async (propertyId) => {
    const URL = `${import.meta.env.VITE_API_URL}/api/v1/web-hook/get-report?propertyId=${propertyId}`;
    const req = await fetch(URL, {
        headers: {
            "Content-Type": 'application/json',
            "x-crawler": token
        }
    })
    const res = await req.json();

    return {
        status: req.status,
        res: res
    }
}

export const delHook = async (hookId) => {
    const URL = `${import.meta.env.VITE_API_URL}/api/v1/web-hook/delete-hook/${hookId}`;
    const req = await fetch(URL, {
        method: 'DELETE',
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

export const generateDes = async (userDes) => {
    const URL = `${import.meta.env.VITE_API_URL}/api/v1/web-hook/generate-description`;
    const req = await fetch(URL, {
        method: 'POST',
        headers: {
            "Content-Type": 'application/json'
        },
        body: JSON.stringify({
            token,
            userDescription: userDes
        })
    })
    const res = await req.json();

    return {
        status: req.status,
        res: res
    }
}

export const exportCode = async (payload, lang) => {
    const URL = `${import.meta.env.VITE_API_URL}/api/v1/web-hook/export-webhook-payload`;
    const req = await fetch(URL, {
        method: 'POST',
        headers: {
            "Content-Type": 'application/json'
        },
        body: JSON.stringify({
            payload,
            lang,
            token
        })
    })
    const res = await req.json();

    return {
        status: req.status,
        res: res
    }
}