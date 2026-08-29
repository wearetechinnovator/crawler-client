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