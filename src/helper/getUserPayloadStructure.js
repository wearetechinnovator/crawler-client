let finalArr = [];

const getUserPayloadStructure = (payload) => {
    finalArr = [];
    const payloadObj = JSON.parse(payload)

    const processObject = (obj, parent = "") => {
        for (const key of Object.keys(obj)) {
            const value = obj[key];

            const fieldDetails = {
                field_name: parent ? `${parent}.${key}` : key,
                type: Array.isArray(value) ? "array" : typeof value,
                map_with: "",
                default_value: "",
                is_empty: true
            };

            finalArr.push(fieldDetails);

            // Nested object
            if (value !== null && typeof value === "object" && !Array.isArray(value)) {
                processObject(value, parent ? `${parent}.${key}` : key);
            }

            // Array
            if (Array.isArray(value)) {
                value.forEach((item, index) => {
                    // Array ke andar object hai
                    if (item !== null && typeof item === "object" && !Array.isArray(item)) {
                        processObject(item, `${parent ? parent + "." : ""}${key}[${index}]`);
                    }
                });
            }
        }
    };

    processObject(payloadObj);

    return finalArr;
};

export {
    getUserPayloadStructure
};