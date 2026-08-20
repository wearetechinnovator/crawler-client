import { useEffect, useState } from "react";
import Select from "react-select";
import Cookies from "js-cookie";

const DynamicForm = ({ data, onSubmit }) => {
    const token = Cookies.get("crawlid");

    const [fields, setFields] = useState([]);
    const [formData, setFormData] = useState({});
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [currentStep, setCurrentStep] = useState(0);

    // form_flow === "1" => Show complete form
    // Otherwise => Show one question at a time
    const isSingleQuestionFlow =
        String(data?.form_flow) !== "1";

    const currentField = fields[currentStep];

    useEffect(() => {
        setFields(data?.payload || []);
        setFormData({});
        setErrors({});
        setCurrentStep(0);
    }, [data]);

    const handleChange = (name, value) => {
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));

        setErrors((prev) => ({
            ...prev,
            [name]: "",
        }));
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

    async function fileToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;

            reader.readAsDataURL(file);
        });
    }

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
                        placeholder={field.placeholder || ""}
                        value={formData[field.field_name] || ""}
                        onChange={(e) =>
                            handleChange(
                                field.field_name,
                                e.target.value
                            )
                        }
                    />
                );

            case "number":
                return (
                    <input
                        type="number"
                        className="border rounded p-2 w-full"
                        placeholder={field.placeholder || ""}
                        value={formData[field.field_name] || ""}
                        onChange={(e) =>
                            handleChange(
                                field.field_name,
                                e.target.value
                            )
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
                            handleChange(
                                field.field_name,
                                e.target.value
                            )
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
                            handleChange(
                                field.field_name,
                                e.target.value
                            )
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
                            handleChange(
                                field.field_name,
                                e.target.value
                            )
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

                            handleChange(
                                field.field_name,
                                file || null
                            );
                        }}
                    />
                );

            case "select":
                return (
                    <Select
                        options={[
                            {
                                label: "Select",
                                value: "",
                            },
                            ...options.map((option) => ({
                                label: option,
                                value: option,
                            })),
                        ]}
                        value={
                            formData[field.field_name]
                                ? {
                                    label:
                                        formData[field.field_name],
                                    value:
                                        formData[field.field_name],
                                }
                                : {
                                    label: "Select",
                                    value: "",
                                }
                        }
                        onChange={(selectedOption) =>
                            handleChange(
                                field.field_name,
                                selectedOption?.value || ""
                            )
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
                        value={(
                            formData[field.field_name] || []
                        ).map((value) => ({
                            label: value,
                            value,
                        }))}
                        onChange={(selectedOptions) =>
                            handleChange(
                                field.field_name,
                                selectedOptions
                                    ? selectedOptions.map(
                                        (item) => item.value
                                    )
                                    : []
                            )
                        }
                    />
                );

            case "radio":
                return (
                    <div className="flex flex-wrap gap-4">
                        {options.map((option) => (
                            <label
                                key={option}
                                className="flex items-center gap-2 cursor-pointer"
                            >
                                <input
                                    type="radio"
                                    name={field.field_name}
                                    value={option}
                                    checked={
                                        formData[field.field_name] ===
                                        option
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
                    <div className="flex flex-wrap gap-3">
                        {options.map((option) => (
                            <label
                                key={option}
                                className="flex items-center gap-2 cursor-pointer"
                            >
                                <input
                                    type="checkbox"
                                    checked={
                                        formData[
                                            field.field_name
                                        ]?.includes(option) || false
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
                return (
                    <p className="text-red-500">
                        Unsupported field type
                    </p>
                );
        }
    };

    const validateFields = (fieldsToValidate) => {
        const validationErrors = {};

        fieldsToValidate.forEach((field) => {
            const value = formData[field.field_name];

            // Required validation
            if (field.is_required === "yes") {
                const isEmpty =
                    value === undefined ||
                    value === null ||
                    value === "" ||
                    (Array.isArray(value) &&
                        value.length === 0) ||
                    (
                        !(value instanceof File) &&
                        typeof value === "object" &&
                        value !== null &&
                        Object.keys(value).length === 0
                    );

                if (isEmpty) {
                    validationErrors[field.field_name] =
                        `${field.field_label} is required`;

                    return;
                }
            }

            // Skip other validations for empty optional fields
            if (value === undefined || value === null || value === "") {
                return;
            }

            // Text / Number length validation
            if (field.type === "text" || field.type === "number") {
                const len = String(value).length;

                const errType = field.type === "text"
                    ? "characters"
                    : "digits";

                if (field.min_len && len < Number(field.min_len)) {
                    validationErrors[field.field_name] = `${field.field_label} must be at least ${field.min_len} ${errType}`;
                }
                else if (field.max_len && len > Number(field.max_len)) {
                    validationErrors[field.field_name] = `${field.field_label} must not exceed ${field.max_len} ${errType}`;
                }
            }

            // Date validation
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

            // Time validation
            if (field.type === "time") {
                if (field.min_time && value < field.min_time) {
                    validationErrors[field.field_name] = `${field.field_label} cannot be before ${field.min_time}`;
                }

                if (field.max_time && value > field.max_time) {
                    validationErrors[field.field_name] = `${field.field_label} cannot be after ${field.max_time}`;
                }
            }

            // File validation
            if (field.type === "file") {
                if (!(value instanceof File)) {
                    validationErrors[field.field_name] = `${field.field_label} is not a valid file`;

                    return;
                }

                const extension =  value.name
                        .split(".")
                        .pop()
                        .toLowerCase();

                const mimeType = value.type.toLowerCase();

                const sizeKB = value.size / 1024;

                // File type validation
                if (field.file_type) {
                    const allowedTypes = field.file_type
                        .split(",")
                        .map((type) =>
                            type.trim().toLowerCase()
                        );

                    const normalizedExtension = extension === "jpeg"
                        ? "jpg"
                        : extension;

                    const isAllowed = allowedTypes.includes(normalizedExtension) || allowedTypes.includes(extension) || allowedTypes.includes(mimeType);

                    if (!isAllowed) {
                        validationErrors[field.field_name] = `${field.field_label} must be one of: ${allowedTypes.join(", ")}`;

                        return;
                    }
                }

                // File size validation
                if (field.file_size) {
                    const maxSizeKB = Number(field.file_size);

                    if (sizeKB > maxSizeKB) {
                        validationErrors[field.field_name] = `${field.field_label} must not exceed ${maxSizeKB} KB`;

                        return;
                    }
                }
            }
        });

        return validationErrors;
    };

    const submitForm = async () => {
        try {
            setLoading(true);

            const payload = {
                ...formData,
            };

            // Convert files to base64
            for (const field of fields) {
                if (field.type === "file" && payload[field.field_name] instanceof File) {
                    const file = payload[field.field_name];

                    const ext = file.name.split(".").pop();

                    payload[field.field_name] = await fileToBase64(file);

                    payload[`${field.field_name}_name`] = file.name;

                    payload[`${field.field_name}_mimetype`] = file.type;

                    payload[`${field.field_name}_ext`] = ext;
                }
            }

            const URL = `${import.meta.env.VITE_API_URL}/api/v1/web-hook/call-hook`;

            const req = await fetch(URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    token,
                    hook: data,
                    result: payload,
                }),
            });

            const res = await req.json();

            if (!req.ok || res.err) {
                return alert(
                    res.err ||
                    res.message ||
                    "Webhook submission failed"
                );
            }

            onSubmit({
                msg: "Form Successfully Submitted",
                payload,
            });

        } catch (err) {
            console.error("Form submission error:", err);

            alert("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    // Full form submit
    const handleSubmit = async (e) => {
        e?.preventDefault();
        const validationErrors = validateFields(fields);

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setErrors({});

        await submitForm();
    };

    // Question-by-question next button
    const handleNext = async () => {
        if (!currentField) return;

        const validationErrors = validateFields([currentField]);

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setErrors({});

        // Last question
        if (currentStep === fields.length - 1) {
            await submitForm();
            return;
        }

        setCurrentStep((prev) => prev + 1);
    };

    const handlePrevious = () => {
        if (currentStep <= 0) return;

        setErrors({});

        setCurrentStep((prev) => prev - 1);
    };

    if (fields.length < 1) {
        return null;
    }

    return (
        <form
            onSubmit={
                isSingleQuestionFlow
                    ? (e) => e.preventDefault()
                    : handleSubmit
            }
            className="w-full mx-auto space-y-5 bg-white shadow p-4 border border-blue-100 text-xs rounded auto__form-field"
        >

            {/* ======================================
                FULL FORM FLOW
                form_flow === "1"
            ======================================= */}
            {!isSingleQuestionFlow && (
                <>
                    {fields.map((field) => (
                        <div
                            className="auto__form-label"
                            key={field._id}
                        >
                            <label className="block font-medium mb-1">
                                {field.field_label}

                                {field.is_required === "yes" && (
                                    <span className="text-red-500 ml-1">
                                        *
                                    </span>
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
                            className="auto__form-btn mt-2 bg-blue-600 text-white px-5 py-2 rounded cursor-pointer disabled:opacity-50"
                            type="submit"
                            disabled={loading}
                        >
                            {loading
                                ? "Submitting..."
                                : "Submit"}
                        </button>
                    </div>
                </>
            )}

            {/* ======================================
                QUESTION BY QUESTION FLOW
                form_flow !== "1"
            ======================================= */}
            {isSingleQuestionFlow &&
                currentField && (
                    <>
                        {/* Progress */}
                        <div className="flex justify-between items-center">
                            <span className="text-gray-500">
                                Question{" "}
                                {currentStep + 1}{" "}
                                of {fields.length}
                            </span>

                            <span className="text-gray-400">
                                {Math.round(
                                    ((currentStep + 1) /
                                        fields.length) *
                                    100
                                )}
                                %
                            </span>
                        </div>

                        {/* Progress Bar */}
                        <div className="w-full h-1 bg-gray-100 rounded overflow-hidden">
                            <div
                                className="h-full bg-blue-600 transition-all duration-300"
                                style={{
                                    width: `${((currentStep + 1) /
                                        fields.length) *
                                        100
                                        }%`,
                                }}
                            />
                        </div>

                        {/* Current Question */}
                        <div className="auto__form-label pt-3">
                            <label className="block font-medium mb-2 text-sm">
                                {currentField.field_label}

                                {currentField.is_required ===
                                    "yes" && (
                                        <span className="text-red-500 ml-1">
                                            *
                                        </span>
                                    )}
                            </label>

                            {renderField(currentField)}

                            {errors[
                                currentField.field_name
                            ] && (
                                    <span className="text-[11px] text-red-500">
                                        {
                                            errors[
                                            currentField.field_name
                                            ]
                                        }
                                    </span>
                                )}
                        </div>

                        {/* Navigation */}
                        <div className="flex justify-between items-center pt-4">
                            <button
                                type="button"
                                onClick={handlePrevious}
                                disabled={
                                    currentStep === 0 ||
                                    loading
                                }
                                className="px-4 py-2 border rounded cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                Previous
                            </button>

                            <button
                                type="button"
                                onClick={handleNext}
                                disabled={loading}
                                className="auto__form-btn bg-blue-600 text-white px-5 py-2 rounded cursor-pointer disabled:opacity-50"
                            >
                                {loading
                                    ? "Submitting..."
                                    : currentStep ===
                                        fields.length - 1
                                        ? "Submit"
                                        : "Next"}
                            </button>
                        </div>
                    </>
                )}
        </form>
    );
};

export default DynamicForm;