import Cookies from 'js-cookie';

export const updateSetting = async (propertyId, widgetSettings) => {
    const token = Cookies.get("crawlid");
    const URL = `${import.meta.env.VITE_API_URL}/api/v1/widget/update-settings`;
    const req = await fetch(URL, {
        method: 'PATCH',
        headers: {
            "Content-Type": 'application/json'
        },
        body: JSON.stringify({
            token,
            propertyId,
            ...widgetSettings
        })
    })
    const res = await req.json();

    return {
        status: req.status,
        res: res
    }
}

export const getSetting = async (propertyId) => {
    const token = Cookies.get("crawlid");
    const URL = `${import.meta.env.VITE_API_URL}/api/v1/widget/get-settings/${propertyId}`;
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