import { useEffect, useState } from "react";
import Select from 'react-select';
import Cookies from 'js-cookie';




const DynamicForm = ({ data }) => {
    const token = Cookies.get("crawlid");
    const [fields, setFields] = useState([]);
    const [formData, setFormData] = useState({});
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});



    useEffect(() => {
        setFields(data.payload);
    }, [data])


    const handleChange = (name, value) => {
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));

        setErrors(pv => {
            return { ...pv, [name]: '' }
        })
    };

    const handleCheckboxChange = (name, value) => {
        const values = formData[name] || [];

        if (values.includes(value)) {
            handleChange(
                name,
                values.filter((v) => v !== value)
            );
        } else {
            handleChange(name, [...values, value]);
        }
    };

    const renderField = (field) => {
        const options =
            field.set_of_value?.[0]
                ?.split("\n")
                .filter(Boolean) || [];

        switch (field.type) {
            case "text":
                return (
                    <input
                        type="text"
                        className="border rounded p-2 w-full"
                        placeholder={field.placeholder}
                        value={formData[field.field_name] || ""}
                        onChange={(e) =>
                            handleChange(field.field_name, e.target.value)
                        }
                    />
                );

            case "number":
                return (
                    <input
                        type="number"
                        className="border rounded p-2 w-full"
                        placeholder={field.placeholder}
                        value={formData[field.field_name] || ""}
                        onChange={(e) =>
                            handleChange(field.field_name, e.target.value)
                        }
                    />
                );

            case "date":
                return (
                    <input
                        type="date"
                        className="border rounded p-2 w-full"
                        value={formData[field.field_name] || ""}
                        onChange={(e) =>
                            handleChange(field.field_name, e.target.value)
                        }
                    />
                );

            case "time":
                return (
                    <input
                        type="time"
                        className="border rounded p-2 w-full"
                        value={formData[field.field_name] || ""}
                        onChange={(e) =>
                            handleChange(field.field_name, e.target.value)
                        }
                    />
                );

            case "date-time":
                return (
                    <input
                        type="datetime-local"
                        className="border rounded p-2 w-full"
                        value={formData[field.field_name] || ""}
                        onChange={(e) =>
                            handleChange(field.field_name, e.target.value)
                        }
                    />
                );

            case "file":
                return (
                    <input
                        type="file"
                        className="border rounded p-2 w-full"
                        onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const reader = new FileReader();
                            reader.onload = () => {
                                const base64 = reader.result;
                                handleChange(field.field_name, base64);
                            };

                            reader.readAsDataURL(file);
                        }

                        }
                    />
                );

            case "select":
                return (
                    <Select
                        options={[
                            { label: "Select", value: "" },
                            ...options.map((option) => ({
                                label: option,
                                value: option,
                            })),
                        ]}
                        value={
                            formData[field.field_name]
                                ? {
                                    label: formData[field.field_name],
                                    value: formData[field.field_name],
                                }
                                : { label: "Select", value: "" }
                        }
                        onChange={(selectedOption) =>
                            handleChange(field.field_name, selectedOption?.value || "")
                        }
                        className="basic-single-select"
                        classNamePrefix="select"
                    />


                );

            case "multi-select":
                return (
                    <Select
                        isMulti
                        options={options.map((option) => ({
                            label: option,
                            value: option,
                        }))}
                        value={
                            (formData[field.field_name] || []).map((value) => ({
                                label: value,
                                value,
                            }))
                        }
                        onChange={(selectedOptions) =>
                            handleChange(
                                field.field_name,
                                selectedOptions
                                    ? selectedOptions.map((item) => item.value)
                                    : []
                            )
                        }
                    />
                );

            case "radio":
                return (
                    <div className="flex gap-4">
                        {options.map((option) => (
                            <label
                                key={option}
                                className="flex items-center gap-2"
                            >
                                <input
                                    type="radio"
                                    name={field.field_name}
                                    value={option}
                                    checked={
                                        formData[field.field_name] === option
                                    }
                                    onChange={() =>
                                        handleChange(
                                            field.field_name,
                                            option
                                        )
                                    }
                                />
                                {option}
                            </label>
                        ))}
                    </div>
                );

            case "checkbox":
                return (
                    <div className="flex flex-row gap-2">
                        {options.map((option) => (
                            <label
                                key={option}
                                className="flex items-center gap-2"
                            >
                                <input
                                    type="checkbox"
                                    checked={
                                        formData[field.field_name]?.includes(
                                            option
                                        ) || false
                                    }
                                    onChange={() =>
                                        handleCheckboxChange(
                                            field.field_name,
                                            option
                                        )
                                    }
                                />
                                {option}
                            </label>
                        ))}
                    </div>
                );

            default:
                return <p>Unsupported field type</p>;
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const validationErrors = {};
        fields.forEach((field) => {
            const value = formData[field.field_name];

            if (field.is_required === "yes") {
                const isEmpty = value === undefined || value === null || value === "" ||
                    (Array.isArray(value) && value.length === 0) ||
                    (value instanceof File === false && typeof value === "object" && value !== null && Object.keys(value).length === 0);

                if (isEmpty) {
                    validationErrors[field.field_name] = `${field.field_label} is required`;
                    return;
                }
            }

            // Skip other validations if value is empty
            if (value === undefined || value === null || value === "") {
                return;
            }

            // Text / Number Length Validation
            if (field.type === "text" || field.type === "number") {
                const len = String(value).length;
                let errType = (field.type === "text") ? "characters" : "digit";

                if (field.min_len && len < Number(field.min_len)) {
                    validationErrors[field.field_name] = `${field.field_label} must be at least ${field.min_len} ${errType}`;
                } else if (field.max_len && len > Number(field.max_len)) {
                    validationErrors[field.field_name] = `${field.field_label} must not exceed ${field.max_len} ${errType}`;
                }
            }

            // Date Validation
            if (field.type === "date") {
                const selectedDate = new Date(value);

                if (field.min_date) {
                    const minDate = new Date(field.min_date);

                    if (selectedDate < minDate) {
                        validationErrors[field.field_name] = `${field.field_label} cannot be before ${field.min_date}`;
                    }
                }

                if (field.max_date) {
                    const maxDate = new Date(field.max_date);

                    if (selectedDate > maxDate) {
                        validationErrors[field.field_name] = `${field.field_label} cannot be after ${field.max_date}`;
                    }
                }
            }

            // Time Validation (expects HH:mm)
            if (field.type === "time") {
                if (field.min_time && value < field.min_time) {
                    validationErrors[field.field_name] = `${field.field_label} cannot be before ${field.min_time}`;
                }

                if (field.max_time && value > field.max_time) {
                    validationErrors[field.field_name] = `${field.field_label} cannot be after ${field.max_time}`;
                }
            }

            if (field.type === "file") {

            }
        });

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setErrors({});
        try {
            setLoading(true);
            const URL = `${import.meta.env.VITE_API_URL}/api/v1/web-hook/call-hook`;
            const req = await fetch(URL, {
                method: 'POST',
                headers: {
                    "Content-Type": 'application/json'
                },
                body: JSON.stringify({
                    token,
                    hook: data,
                    result: formData
                })
            })
            const res = await req.json();
            if (req.status !== 200 || res.err) {
                console.log(res.err)
                return;
            }

            return;

        } catch (err) {
            console.log(err)
        } finally {
            setLoading(false);
        }
    };


    if (fields?.length < 1) {
        return;
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="w-full mx-auto space-y-5 bg-white shadow p-4 border border-blue-100 text-xs rounded auto__form-field"
        >
            {fields?.map((field) => (
                <div className="auto__form-label" key={field._id}>
                    <label className="block font-medium mb-1">
                        {field.field_label}

                        {field.is_required === "yes" && (
                            <span className="text-red-500">*</span>
                        )}
                    </label>

                    {renderField(field)}

                    {errors[field.field_name] && (
                        <span className="text-[11px] text-red-500">
                            {errors[field.field_name]}
                        </span>
                    )}
                </div>
            ))}

            <div className="text-end">
                <button
                    className="auto__form-btn mt-2 bg-blue-600 text-white px-5 py-2 rounded cursor-pointer"
                    type="submit"
                >
                    Submit
                </button>
            </div>
        </form>
    );
};

export default DynamicForm;