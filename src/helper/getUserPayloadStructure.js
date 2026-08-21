let finalArr = [];

const getUserPayloadStructure = (payload) => {
    finalArr = [];
    const payloadObj = JSON.parse(payload)

    const processObject = (obj, parent = "", depth = 0) => {
        for (const key of Object.keys(obj)) {
            const value = obj[key];

            const fieldDetails = {
                field_name: parent ? `${parent}.${key}` : key,
                type: Array.isArray(value) ? "array" : typeof value,
                map_with: "",
                default_value: "",
                is_empty: true,
                depth: depth
            };

            finalArr.push(fieldDetails);

            // Nested object
            if (value !== null && typeof value === "object" && !Array.isArray(value)) {
                processObject(value, parent ? `${parent}.${key}` : key, depth + 1);
            }

            // Array
            if (Array.isArray(value)) {
                value.forEach((item, index) => {
                    finalArr.push({
                        field_name: parent ? `${parent}.${key}[${index}]` : key,
                        type: Array.isArray(item) ? "array" : typeof item,
                        map_with: "",
                        default_value: "",
                        is_empty: true,
                        depth: depth + 1
                    });

                    // Array ke andar object hai
                    if (item !== null && typeof item === "object") {
                        processObject(item, `${parent ? parent + "." : ""}${key}[${index}]`, depth + 1);
                    }
                });
            }
        }
    };

    processObject(payloadObj);

    return finalArr;
};


export {
    getUserPayloadStructure,
};