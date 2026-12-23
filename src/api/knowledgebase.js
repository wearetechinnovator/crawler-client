import Cookies from 'js-cookie';

export const addKnowledge = async (data) => {
    const token = Cookies.get("crawlid");
    const URL = `${import.meta.env.VITE_API_URL}/api/v1/knowledge-source/add`;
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

export const editKnowledge = async (data) => {
    const token = Cookies.get("crawlid");
    const URL = `${import.meta.env.VITE_API_URL}/api/v1/knowledge-source/update`;
    const req = await fetch(URL, {
        method: 'PATCH',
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