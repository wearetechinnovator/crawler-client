function walkPayload(payload, onField) {
    const root = JSON.parse(payload);
    if (!root || typeof root !== 'object') throw new Error('Invalid JSON structure');

    function visit(container, parent = '', path = []) {
        for (const [key, value] of Object.entries(container)) {
            const array = Array.isArray(container);
            const name = array ? `${parent}[${key}]` : parent ? `${parent}.${key}` : key;
            const nextPath = [...path, array ? Number(key) : key];
            const type = value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value;
            const nested = type === 'array' || type === 'object';
            onField(JSON.stringify(nextPath), { field_name: name, type, depth: path.length }, nested);
            if (nested) visit(value, name, nextPath);
        }
    }

    visit(root);
}

const getUserPayloadStructure = (payload, previousPayload, previousFields) => {
    // Match leaves by their exact path, even when keys contain dots or brackets.
    const mappings = new Map();
    if (previousPayload && previousFields?.length) {
        let index = 0;
        walkPayload(previousPayload, (path, _, nested) => {
            const row = previousFields[index++];
            if (!nested && row) mappings.set(path, row);
        });
    }

    const fields = [];
    walkPayload(payload, (path, field, nested) => {
        const saved = !nested && mappings.get(path);
        fields.push(saved
            ? { ...saved, ...field }
            : { ...field, map_with: '', default_value: '', is_empty: true });
    });
    return fields;
};

export {
    getUserPayloadStructure,
};
