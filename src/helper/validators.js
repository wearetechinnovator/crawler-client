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