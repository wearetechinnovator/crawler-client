import Cookies from 'js-cookie';

const token = Cookies.get("crawlid");

export const addProperty = async (data) => {
    const URL = `${import.meta.env.VITE_API_URL}/api/v1/properties/add-properties`;
    const req = await fetch(URL, {
        method: 'POST',
        headers: {
            "Content-Type": 'application/json'
        },
        body: JSON.stringify({ ...data, token })
    })
    const res = await req.json();

    return {
        status: req.status,
        res: res
    }
}

export const updateProperty = async (settingData, id) => {
    const URL = `${import.meta.env.VITE_API_URL}/api/v1/properties/update-property`;
    const req = await fetch(URL, {
        method: 'PATCH',
        headers: {
            "Content-Type": 'application/json'
        },
        body: JSON.stringify({ ...settingData, token, id })
    })
    const res = await req.json();

    return {
        status: req.status,
        res: res
    }
}

export const delProperty = async (id) => {
    const URL = `${import.meta.env.VITE_API_URL}/api/v1/properties/delete-property/${id}`;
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

export const checkVerification = async (propery_id) => {
    const URL = `${import.meta.env.VITE_API_URL}/api/v1/properties/check-property-verification`;
    const req = await fetch(URL, {
        method: 'POST',
        headers: {
            "Content-Type": 'application/json'
        },
        body: JSON.stringify({ token, propery_id })
    })
    const res = await req.json();

    return {
        status: req.status,
        res: res
    }
}

export const rotateKey = async (propertyId) => {
    const URL = `${import.meta.env.VITE_API_URL}/api/v1/properties/rotate-key`;
    const req = await fetch(URL, {
        method: 'PATCH',
        headers: {
            "Content-Type": 'application/json'
        },
        body: JSON.stringify({ propertyId: propertyId, token })
    })
    const res = await req.json();

    return {
        status: req.status,
        res: res
    }
}