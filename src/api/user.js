import Cookies from 'js-cookie';

export const updateUser = async (generalData, base64Data) => {
    const token = Cookies.get("crawlid");
    const URL = `${import.meta.env.VITE_API_URL}/api/v1/users/update`;
    const req = await fetch(URL, {
        method: 'PATCH',
        headers: {
            "Content-Type": 'application/json'
        },
        body: JSON.stringify({
            token,
            name: generalData.fullName,
            profile_img: base64Data,
            removeImg: generalData.removeImg,
            phoneNumber: generalData.phoneNumber
        })
    })
    const res = await req.json();

    return {
        status: req.status,
        res: res
    }
}

