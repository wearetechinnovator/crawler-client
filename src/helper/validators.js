export const isNumber = (value) => {
    return /^\d+$/.test(value)
}

export const isValidUrl = (value) => {
    try {
        const url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:";
    } catch (_) {
        return false;
    }
}

export const isValidJSON = (data) => {
    try {
        JSON.parse(data);
        return true;
    } catch (error) {
        return false;
    }
};

export function isBase64(str) {
    if (typeof str !== 'string' || str === '') return false;
    return /^data:.*;base64,/.test(str);
}

export function isValidEmail(str) {
    if (typeof str !== 'string' || str.length > 254) return false;

    const [local, domain, extra] = str.split('@');
    if (!local || local.length > 64 || !domain || extra !== undefined) return false;

    const validLocal = local.split('.').every(part => /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+$/i.test(part));
    const validDomain = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(domain);
    return validLocal && validDomain;
}
