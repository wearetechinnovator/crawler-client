import Cookies from 'js-cookie';

const token = Cookies.get("crawlid");

export const addKnowledge = async (data) => {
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