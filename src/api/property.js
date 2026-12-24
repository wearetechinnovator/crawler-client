import Cookies from 'js-cookie';

export const addProperty = async (data) => {
    const token = Cookies.get("crawlid");
    const URL = `${import.meta.env.VITE_API_URL}/api/v1/properties`;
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
    const token = Cookies.get("crawlid");
    const URL = `${import.meta.env.VITE_API_URL}/api/v1/properties`;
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
    const token = Cookies.get("crawlid");
    const URL = `${import.meta.env.VITE_API_URL}/api/v1/properties/${id}`;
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

export const checkVerification = async (sourceId) => {
    const token = Cookies.get("crawlid");
    const URL = `${import.meta.env.VITE_API_URL}/api/v1/knowledge-source/check-website-verification`;
    const req = await fetch(URL, {
        method: 'POST',
        headers: {
            "Content-Type": 'application/json'
        },
        body: JSON.stringify({ token, sourceId })
    })
    const res = await req.json();

    return {
        status: req.status,
        res: res
    }
}

export const rotateKey = async (propertyId) => {
    const token = Cookies.get("crawlid");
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

export const updatePropertySetting = async (propertyId, data) => {
    const token = Cookies.get("crawlid");
    const URL = `${import.meta.env.VITE_API_URL}/api/v1/properties/setting/update`;
    const req = await fetch(URL, {
        method: 'PATCH',
        headers: {
            "Content-Type": 'application/json'
        },
        body: JSON.stringify({ propertyId: propertyId, token, ...data })
    })
    const res = await req.json();

    return {
        status: req.status,
        res: res
    }
}

export const getPropertySetting = async (propertyId) => {
    const token = Cookies.get("crawlid");
    const URL = `${import.meta.env.VITE_API_URL}/api/v1/properties/setting/get/${propertyId}`;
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

export const polishUserPrompt = async (propertyId, userPrompt) => {
    const token = Cookies.get("crawlid");
    const URL = `${import.meta.env.VITE_API_URL}/api/v1/properties/polish-prompt`;
    const req = await fetch(URL, {
        method: 'POST',
        headers: {
            "Content-Type": 'application/json'
        },
        body: JSON.stringify({ propertyId: propertyId, token, userPrompt })
    })
    const res = await req.json();

    return {
        status: req.status,
        res: res
    }
}

export const getConstantPrompt = async () => {
    const token = Cookies.get("crawlid");
    const URL = `${import.meta.env.VITE_API_URL}/api/v1/properties/get-constant-prompt`;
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


export const saveCustomEqualizer = async (data) => {
    const token = Cookies.get("crawlid");
    const URL = `${import.meta.env.VITE_API_URL}/api/v1/properties/custom-equalizer`;
    const req = await fetch(URL, {
        method: "POST",
        headers: {
            "Content-Type": 'application/json'
        },
        body: JSON.stringify({ token, ...data })
    })
    const res = await req.json();

    return {
        status: req.status,
        res: res
    }
}

export const getCustomEqualizer = async (propertyId) => {
    const token = Cookies.get("crawlid");
    const URL = `${import.meta.env.VITE_API_URL}/api/v1/properties/custom-equalizer/${propertyId}`;
    const req = await fetch(URL, { headers: { "x-crawler": token } })
    const res = await req.json();

    return {
        status: req.status,
        res: res
    }
}

export const deleteCustomEqualizer = async (data) => {
    const token = Cookies.get("crawlid");
    const URL = `${import.meta.env.VITE_API_URL}/api/v1/properties/custom-equalizer`;
    const req = await fetch(URL, {
        method: "DELETE",
        headers: {
            "Content-Type": 'application/json'
        },
        body: JSON.stringify({ token, ...data })
    })
    const res = await req.json();

    return {
        status: req.status,
        res: res
    }
}