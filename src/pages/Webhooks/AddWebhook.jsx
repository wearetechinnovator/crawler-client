import Navbar from '@/components/Navbar'
import Sidebar from '@/components/Sidebar'
import { useEffect, useState, lazy, Suspense } from 'react';
import { useSelector } from 'react-redux';
import SyntaxHighlighter from "react-syntax-highlighter/dist/esm/prism-light";
import json from "react-syntax-highlighter/dist/esm/languages/prism/json";
import coldarkDark from "react-syntax-highlighter/dist/esm/styles/prism/coldark-dark";
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
} from "@/components/ui/drawer";
import { useNavigate, useParams } from 'react-router-dom';
import useToast from '@/hooks/useToast';
import Toast from '@/components/Toast';
import Loading from '../../components/Loading'

import { FaDatabase, FaLink } from 'react-icons/fa6';
import { RiBracesFill, RiInformation2Fill, RiMindMap } from "react-icons/ri";
import { LuFileJson } from "react-icons/lu";
import { FaWpforms } from "react-icons/fa6";
import { LuShieldEllipsis } from "react-icons/lu";
import { LuEye } from "react-icons/lu";
import { MdDataObject, MdOutlineDataArray, MdOutlineWebhook } from "react-icons/md";
import { MdEdit, MdOutlineHPlusMobiledata } from "react-icons/md";
import { FaRegTrashCan } from "react-icons/fa6";
import { AiOutlineReload } from "react-icons/ai";
import { FaRegSave } from "react-icons/fa";
import { IoEyeOff } from "react-icons/io5";
import { IoArrowBackOutline } from "react-icons/io5";
import { TiFlowMerge } from "react-icons/ti";
import { RxDragHandleDots2 } from "react-icons/rx";
import { RiAiGenerate2 } from "react-icons/ri";
import { getHook, saveHook, updateHook, generateDes } from '@/api/webhook';
import { BsFiletypeJson } from 'react-icons/bs';

const AceEditor = lazy(() => import("@/components/JsonEditor"));
import { getUserPayloadStructure } from '@/helper/getUserPayloadStructure';
import MySwitch from '@/components/MySwitch';
import { GrDatabase } from 'react-icons/gr';



const INPUT_FIELDS = [
    "text", "number", "date", "time", "date-time", "file",
    "select", "multi-select", "checkbox", "radio"
];
const MULTI_FIELDS = ['select', 'multi-select', 'radio', 'checkbox'];
const HTTP_METHOD = ['post', 'patch', 'put'];
const EMPTY_FIELD_OPTIONS = {
    set_of_value: '', file_type: '', file_size: '',
    min_date: '', max_date: '', min_time: '', max_time: '', min_len: '', max_len: ''
};
const EMPTY_FIELD = {
    field_name: '', field_label: '', type: 'text', is_required: 'no', placeholder: '',
    index: null, ...EMPTY_FIELD_OPTIONS
};
const EMPTY_HEADER = { header_name: '', header_value: '', index: null };
const EMPTY_WEBHOOK = {
    webhook_name: '', description: '', status: 'true', webhook_url: '', http_method: 'post',
    payload_format: 'json', authentication_type: 'signature', secret_token: '',
    signature_header_name: 'X-CrawlBot', payload: [], header: [], form_flow: '1',
    is_mapped: false, data_destination: 'extranal' // 'extranal' | 'inbox'
};

// Older mappings used the field name alone. Distinguish fields named
// "other" or "timestamp" from the two built-in mapping options.
const isFieldMapping = row => row.is_field ?? Boolean(row.map_with && !["other", "timestamp"].includes(row.map_with));

function editField(field, index) {
    const dateLength = field.type === 'date-time' ? 16 : 10;
    return {
        ...EMPTY_FIELD, ...field, index,
        set_of_value: Array.isArray(field.set_of_value) ? field.set_of_value.join('\n') : field.set_of_value || '',
        min_date: field.min_date?.slice(0, dateLength) || '',
        max_date: field.max_date?.slice(0, dateLength) || ''
    };
}

SyntaxHighlighter.registerLanguage("json", json);

const AddWebhook = ({ mode }) => {
    const { id } = useParams();
    const editing = mode === 'edit';
    const { toast, showToast, hideToast } = useToast();
    const propertyId = useSelector(state => state.property.currentPropertyId);
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [secretShow, setSecretShow] = useState(true);
    const [payloadData, setPayloadData] = useState(EMPTY_FIELD);
    const [headerData, setHeaderData] = useState(EMPTY_HEADER);
    const [data, setData] = useState(EMPTY_WEBHOOK);
    const [payloadPreview, setPayloadPreview] = useState({});
    const reloadPayloadPreview = fields => {
        setPayloadPreview(Object.fromEntries(fields.map(p => [p.field_name, p.default ?? ""])));
    };
    const limitKey = payloadData.type === 'time' ? 'time' : ['text', 'number'].includes(payloadData.type) ? 'len' : 'date';
    const [payloadDrawer, setPayloadDrawer] = useState(false);
    const [headerDrawer, setHeaderDrawer] = useState(false);
    const [dragIndex, setDragIndex] = useState(null);
    const [userRawPayload, setUserRawPayload] = useState("");
    const [userStructurePayload, setUserStructurePayload] = useState(null);


    useEffect(() => {
        if (!editing || !id || !propertyId) return;
        let cancelled = false;
        (async () => {
            try {
                const { res, status } = await getHook(id);
                if (cancelled) return;
                if (status !== 200 || !res.data || res.data.property_id !== propertyId) {
                    showToast({ message: res.err || "Webhook not found.", type: 'error' });
                    return;
                }

                const hook = res.data;
                const mapping = hook.is_mapped && hook.mapped_json ? JSON.parse(hook.mapped_json) : null;
                setData({ ...EMPTY_WEBHOOK, ...hook });
                reloadPayloadPreview(hook.payload);
                setUserRawPayload(hook.user_raw_payload || "");
                setUserStructurePayload(Array.isArray(mapping) ? mapping : null);
            } catch {
                if (!cancelled) showToast({ message: "Could not load webhook.", type: 'error' });
            }
        })();
        return () => { cancelled = true; };
    }, [editing, id, propertyId, showToast]);

    const addPayloadData = () => {
        const required = ['field_name', 'field_label', 'placeholder'];
        if (MULTI_FIELDS.includes(payloadData.type)) required.push('set_of_value');
        const missing = required.filter(key => !payloadData[key]?.trim());
        if (missing.length) {
            setPayloadData({ ...payloadData, ...Object.fromEntries(missing.map(key => [key, null])) });
            return;
        }

        const { index, ...field } = payloadData;
        field.field_name = field.field_name.trim();
        if (data.payload.some((p, i) => i !== index && p.field_name === field.field_name)) {
            showToast({ message: "Field names must be unique.", type: 'error' });
            return;
        }

        const previousName = data.payload[index]?.field_name;
        if (previousName && previousName !== field.field_name) {
            setUserStructurePayload(prev => prev?.map(p => isFieldMapping(p) && p.map_with === previousName
                ? { ...p, map_with: field.field_name, is_field: true } : p) ?? null);
        }
        const payload = index === null ? [...data.payload, field] : data.payload.map((p, i) => i === index ? field : p);
        setData(prev => ({ ...prev, payload }));
        reloadPayloadPreview(payload);
        if (index !== null) setPayloadDrawer(false);
        setPayloadData(EMPTY_FIELD);
    };

    const deletePayloadData = index => {
        const name = data.payload[index].field_name;
        setUserStructurePayload(prev => prev?.map(p => isFieldMapping(p) && p.map_with === name
            ? { ...p, map_with: '', is_empty: true, is_field: false } : p) ?? null);
        const payload = data.payload.filter((_, i) => i !== index);
        setData(prev => ({ ...prev, payload }));
        reloadPayloadPreview(payload);
    };

    const addHeaderData = () => {
        const { index, header_name, header_value } = headerData;
        if (!header_name?.trim() || !header_value?.trim()) {
            setHeaderData({ index, header_name: header_name?.trim() || null, header_value: header_value?.trim() || null });
            return;
        }
        const header = { header_name: header_name.trim(), header_value: header_value.trim() };
        if (data.header.some((h, i) => i !== index && h.header_name.toLowerCase() === header.header_name.toLowerCase())) {
            showToast({ message: "Header names must be unique.", type: 'error' });
            return;
        }
        setData(prev => ({
            ...prev,
            header: index === null ? [...prev.header, header] : prev.header.map((h, i) => i === index ? header : h)
        }));
        if (index !== null) setHeaderDrawer(false);
        setHeaderData(EMPTY_HEADER);
    };

    const deleteHeaderData = index => {
        setData(prev => ({ ...prev, header: prev.header.filter((_, i) => i !== index) }));
    };

    function generateToken() {
        const bytes = crypto.getRandomValues(new Uint8Array(16));
        const secret = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');

        if (data.authentication_type === "bearer_token") {
            setData({ ...data, secret_token: `Bearer ${secret}` });
            return;
        }

        setData({ ...data, secret_token: secret });
    }

    // Used Save & Update Field Validation;
    function saveValidation() {
        const validation = [
            { field: 'webhook_name', msg: "Webhook name can't be blank" },
            { field: 'description', msg: "Description can't be blank" },
            { field: 'webhook_url', msg: "Webhook End Point can't be blank" },
            { field: 'signature_header_name', msg: "Signature header name can't be blank" },
        ];

        for (const f of validation) {
            if (f.field === 'signature_header_name' && data.authentication_type !== 'signature') continue;
            if ((f.field === 'webhook_url' || f.field === "signature_header_name") && data.data_destination === 'inbox') continue;
            if (!data[f.field]?.trim()) {
                showToast({ message: f.msg, type: 'error' });
                return false;
            }
        }

        if (data.data_destination == "extranal" && data.authentication_type !== 'none' && !data.secret_token?.trim()) {
            showToast({ message: "Please enter your secret token", type: 'error' });
            return false;
        }

        if (data.payload.length === 0) {
            showToast({ message: "At least one field is required in Payload Schema", type: 'error' });
            return false;
        }

        if (data.payload.some(p => !p.field_name || p.field_name === "")) {
            showToast({ message: "Invalid payload data", type: 'error' });
            return false;
        }

        if (data.header.some(p => !p.header_name?.trim() || !p.header_value?.trim())) {
            showToast({ message: "Invalid header data", type: 'error' });
            return false;
        }

        if (data.is_mapped && (!userStructurePayload?.length || userRawPayload !== data.user_raw_payload)) {
            showToast({ message: "Click Load JSON before saving the mapping.", type: 'error' });
            return false;
        }

        return true;
    }

    const ready = propertyId && (!editing || (id === data._id && data.property_id === propertyId));
    const saveWebhook = async () => {
        if (!ready || loading || !saveValidation()) return;
        try {
            setLoading(true);
            const body = {
                ...data,
                webhook_name: data.webhook_name.trim(),
                webhook_url: data.webhook_url.trim(),
                user_raw_payload: data.is_mapped ? userRawPayload : "",
                mapped_json: data.is_mapped ? JSON.stringify(userStructurePayload) : ""
            };
            const { res, status } = editing
                ? await updateHook(propertyId, body, id)
                : await saveHook(propertyId, body);
            if (status !== 200 || res.err) {
                showToast({ message: res.err, type: 'error' });
                return;
            }
            showToast({ message: res.msg, type: 'success' });
            if (!editing) {
                setData(EMPTY_WEBHOOK);
                setPayloadPreview({});
                setUserRawPayload("");
                setUserStructurePayload(null);
            }
        } catch {
            showToast({ message: "Could not save webhook.", type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleDrop = (dropIndex) => {
        if (dragIndex === null || dragIndex === dropIndex) return;

        const newPayload = [...data.payload];

        const draggedItem = newPayload.splice(dragIndex, 1)[0];
        newPayload.splice(dropIndex, 0, draggedItem);

        setData((prev) => ({
            ...prev,
            payload: newPayload,
        }));

        reloadPayloadPreview(newPayload);
        setDragIndex(null);
    };

    const generateDescription = async () => {
        try {
            setLoading(true);
            const { res, status } = await generateDes(data.description);
            if (status !== 200) {
                return showToast({ message: res.err, type: 'error' });
            }

            setData(prev => prev.description === data.description ? { ...prev, description: res.data } : prev);
        } catch {
            return showToast({ message: "Something went wrong", type: 'error' });
        } finally {
            setLoading(false);
        }
    }

    const onJsonMapOptionChange = (idx, val) => {
        const isField = val.startsWith("field:");

        setUserStructurePayload(prev => prev.map((field, i) => i !== idx ? field : {
            ...field, map_with: isField ? val.slice(6) : val, is_field: isField, is_empty: val === "",
            default_value: val === "timestamp" ? "date" : ""
        }));
    };

    return (
        <>
            <div className="h-screen w-full bg-background text-on-background flex fixed">
                <Sidebar activeTab={'webhooks'} />
                <div className="content__body">
                    <Navbar />
                    <main>
                        <section className='w-full'>
                            <div className="flex justify-between items-center w-full">
                                <div>
                                    <div className='flex items-center gap-2'>
                                        <h1 className="text-xl font-bold text-on-surface tracking-tight font-sans">
                                            {editing ? 'Edit Webhook' : 'Add Webhooks'}
                                        </h1>
                                        <div className=' w-6.5 h-6.5 bg-blue-50 p-1 flex items-center justify-center rounded'>
                                            <FaLink className='text-blue-500' size={20} />
                                        </div>
                                    </div>
                                    <p className='text-xs text-gray-500 mt-2'>
                                        Configure this webhook to send data to your external API when an event occurs.
                                    </p>
                                </div>
                            </div>
                        </section>

                        {/* Basic Information  and Data source*/}
                        <section className='content__card flex flex-col md:flex-row items-start gap-4 w-full mt-4'>
                            <div className='w-full'>
                                <div className='flex items-center gap-2'>
                                    <div className='w-7 h-7 bg-blue-50 p-1 flex items-center justify-center rounded'>
                                        <RiInformation2Fill className='text-blue-500' size={16} />
                                    </div>
                                    <p className='text-sm font-semibold'>Basic Information</p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-1 gap-4 mt-3">
                                    <div className='w-full flex items-center gap-2'>
                                        <div>
                                            <label htmlFor="webhook-name" className='text-xs font-semibold'>
                                                Webhook Name*
                                            </label>
                                            <input
                                                type="text"
                                                id='webhook-name'
                                                placeholder='My Webhook'
                                                className='w-full mt-1 border border-gray-200 rounded p-2 text-xs outline-none text-gray-600 font-semibold'
                                                value={data.webhook_name}
                                                onChange={(e) => setData({ ...data, webhook_name: e.target.value })}
                                            />
                                        </div>
                                        <div className='mt-2'>
                                            <label className='text-xs font-semibold'>
                                                Status
                                            </label>

                                            <div className='flex items-center gap-2 mt-1'>
                                                <MySwitch
                                                    value={data.status === 'true'}
                                                    onChange={(v) => {
                                                        setData({ ...data, status: v.toString() })
                                                    }}
                                                />
                                                <p className='text-xs text-gray-800 font-semibold'>
                                                    Enable or disable this webhook
                                                </p>
                                            </div>
                                            <p className='text-xs text-gray-500 mt-2'>
                                                Disable to pause this without deleting it
                                            </p>
                                        </div>
                                    </div>
                                    <div className='w-full'>
                                        <div>
                                            <label htmlFor="webhook-description" className='text-xs font-semibold'>
                                                Description *
                                                <button
                                                    disabled={loading || !ready}
                                                    onClick={generateDescription}
                                                    className='ml-2 text-blue-400 cursor-pointer hover:underline'>
                                                    <RiAiGenerate2 className='inline' size={20} /> Improve with AI
                                                    {loading && <div className='loading spin-icon inline-block ml-1 -mb-0.5' />}
                                                </button>
                                            </label>
                                            <textarea
                                                id='webhook-description'
                                                placeholder='Describe your webhook'
                                                className='w-full mt-1 border border-gray-200 rounded p-2 text-xs outline-none text-gray-600 font-semibold'
                                                onChange={(e) => setData({ ...data, description: e.target.value })}
                                                value={data.description}
                                            ></textarea>
                                            <p className='text-xs text-gray-500'>
                                                <RiInformation2Fill className='inline mr-1' />
                                                Provide a clear description of this webhook so the AI knows when to use it.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className='w-full'>
                                <div className='flex items-center gap-2'>
                                    <div className='w-7 h-7 bg-blue-50 p-1 flex items-center justify-center rounded'>
                                        <GrDatabase className='text-blue-500' size={16} />
                                    </div>
                                    <p className='text-sm font-semibold'>Data Destination</p>
                                </div>
                                <p className='text-xs text-gray-500'>Choose where your chatbot collects and sends form submissions.</p>

                                <div className='w-full flex gap-2 flex-col mt-4'>
                                    <div
                                        className={`p-4 text-xs font-semibold border rounded w-full flex items-center gap-2 cursor-pointer transition-colors
                                                    ${data.data_destination === 'inbox'
                                                ? 'border-blue-500 bg-blue-50'
                                                : 'border-gray-200 hover:bg-gray-100'
                                            }`}
                                        onClick={() => setData({ ...data, data_destination: 'inbox', is_mapped: false })}
                                    >
                                        <FaDatabase size={20} className='text-blue-400' />

                                        <div>
                                            <span className='text-[13px]'>Lead Inbox</span>
                                            <p className="text-[10px] text-gray-500">
                                                Store submissions directly within EchoBot AI without an external API.
                                            </p>
                                        </div>
                                    </div>

                                    <div
                                        className={`p-4 text-xs font-semibold border rounded w-full flex items-center gap-2 cursor-pointer transition-colors
                                                    ${data.data_destination === 'extranal'
                                                ? 'border-blue-500 bg-blue-50'
                                                : 'border-gray-200 hover:bg-gray-100'
                                            }`}
                                        onClick={() => setData({ ...data, data_destination: 'extranal' })}
                                    >
                                        <MdOutlineWebhook size={20} className='text-blue-400' />

                                        <div>
                                            <span className='text-[13px]'>External Webhook</span>
                                            <p className="text-[10px] text-gray-500">
                                                Send submissions to your CRM, API, or external service.
                                            </p>
                                        </div>
                                    </div>

                                </div>
                            </div>
                        </section>


                        {
                            data.data_destination === "extranal" && (
                                <>
                                    {/* Endpoint Configuration */}
                                    < section className='content__card'>
                                        <div className='flex items-center gap-2'>
                                            <div className='w-7 h-7 bg-blue-50 p-1 flex items-center justify-center rounded'>
                                                <FaLink className='text-blue-500' size={16} />
                                            </div>
                                            <p className='text-sm font-semibold'>Endpoint Configuration</p>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                                            <div className='w-full'>
                                                <div>
                                                    <label htmlFor="webhook-url" className='text-xs font-semibold'>
                                                        Endpoint URL*
                                                    </label>
                                                    <input
                                                        type="text"
                                                        id='webhook-url'
                                                        placeholder='https://example.com/webhook'
                                                        className='w-full mt-1 border border-gray-200 rounded p-2 text-xs outline-none text-gray-600 font-semibold'
                                                        value={data.webhook_url}
                                                        onChange={(e) => setData({ ...data, webhook_url: e.target.value })}
                                                    />
                                                </div>
                                                <div className='mt-3'>
                                                    <label htmlFor="webhook-name" className='text-xs font-semibold'>
                                                        Payload Format
                                                    </label>
                                                    <div className='w-full flex mt-1 gap-2'>
                                                        <div
                                                            className={`px-3 py-3 text-xs font-semibold border rounded w-full flex items-center gap-2 cursor-pointer transition-colors
                                                    ${data.payload_format === 'json'
                                                                    ? 'border-blue-500 bg-blue-50'
                                                                    : 'border-gray-200 hover:bg-gray-100'
                                                                }`}
                                                            onClick={() => setData({ ...data, payload_format: 'json' })}
                                                        >
                                                            <LuFileJson size={20} />

                                                            <div>
                                                                JSON
                                                                <p className="text-[10px] text-gray-500">
                                                                    application/json
                                                                </p>
                                                            </div>
                                                        </div>

                                                        <div
                                                            className={`px-3 py-3 text-xs font-semibold border rounded w-full flex items-center gap-2 cursor-pointer transition-colors
                                                    ${data.payload_format === 'form_data'
                                                                    ? 'border-blue-500 bg-blue-50'
                                                                    : 'border-gray-200 hover:bg-gray-100'
                                                                }`}
                                                            onClick={() => setData({ ...data, payload_format: 'form_data', is_mapped: false })}
                                                        >
                                                            <FaWpforms size={20} />

                                                            <div>
                                                                Form Data
                                                                <p className="text-[10px] text-gray-500">
                                                                    multipart/form-data
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <p className='text-xs text-gray-500 mt-2'>
                                                        The format of the data sent in the request body.
                                                    </p>
                                                </div>
                                            </div>
                                            <div className='w-full'>
                                                <div>
                                                    <label htmlFor="webhook-method" className='text-xs font-semibold'>
                                                        HTTP Method
                                                    </label>
                                                    <span className='text-xs text-gray-500 ml-2'>(Optional)</span>
                                                    <select
                                                        id='webhook-method'
                                                        className='w-full mt-1 border border-gray-200 rounded p-2 text-xs outline-none text-gray-600 font-semibold'
                                                        value={data.http_method}
                                                        onChange={(e) => setData({ ...data, http_method: e.target.value })}
                                                    >
                                                        {HTTP_METHOD.map(m => <option key={m} value={m}>{m.toUpperCase()}</option>)}
                                                    </select>
                                                </div>
                                            </div>
                                        </div>
                                    </section>

                                    {/* Authentication */}
                                    <section className='content__card'>
                                        <div className='flex items-center gap-2'>
                                            <div className='w-7 h-7 bg-blue-50 p-1 flex items-center justify-center rounded'>
                                                <LuShieldEllipsis className='text-blue-500' size={16} />
                                            </div>
                                            <p className='text-sm font-semibold'>Authentication</p>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                                            <div className='w-full'>
                                                <p className='text-xs font-semibold'>Authentication Type *</p>

                                                <div className="mt-3 flex items-start gap-2">
                                                    <input
                                                        type="radio"
                                                        name="authType"
                                                        value="signature"
                                                        id='signature'
                                                        checked={data.authentication_type === "signature"}
                                                        onChange={(e) =>
                                                            setData({
                                                                ...data,
                                                                authentication_type: e.target.value,
                                                                secret_token: data.secret_token?.replace(/^Bearer\s+/i, "") || ''
                                                            })
                                                        }
                                                    />

                                                    <label htmlFor='signature'>
                                                        <p className="text-xs font-semibold">
                                                            Signature (Recommended)
                                                        </p>
                                                        <p className="text-[10px] text-gray-500">
                                                            Secure your webhook with a signature.
                                                        </p>
                                                    </label>
                                                </div>

                                                <div className="mt-3 flex items-start gap-2">
                                                    <input
                                                        type="radio"
                                                        name="authType"
                                                        value="bearer_token"
                                                        id='bearer_token'
                                                        checked={data.authentication_type === "bearer_token"}
                                                        onChange={(e) =>
                                                            setData({
                                                                ...data,
                                                                authentication_type: e.target.value,
                                                                secret_token: data.secret_token ? `Bearer ${data.secret_token.replace(/^Bearer\s+/i, "")}` : ''
                                                            })
                                                        }
                                                    />

                                                    <label htmlFor='bearer_token'>
                                                        <p className="text-xs font-semibold">Bearer Token</p>
                                                        <p className="text-[10px] text-gray-500">
                                                            Send a secret token in the Authorization header of the request.
                                                        </p>
                                                    </label>
                                                </div>

                                                <div className="mt-3 flex items-start gap-2">
                                                    <input
                                                        type="radio"
                                                        name="authType"
                                                        value="none"
                                                        id='authNone'
                                                        checked={data.authentication_type === "none"}
                                                        onChange={(e) =>
                                                            setData({
                                                                ...data,
                                                                authentication_type: e.target.value,
                                                                secret_token: ''
                                                            })
                                                        }
                                                    />

                                                    <label htmlFor='authNone'>
                                                        <p className="text-xs font-semibold">No Authentication</p>
                                                        <p className="text-[10px] text-gray-500">
                                                            Do not authenticate the webhook.
                                                        </p>
                                                    </label>
                                                </div>
                                            </div>

                                            {
                                                ["signature", "bearer_token"].includes(data.authentication_type) && (
                                                    <div className='w-full'>
                                                        <div>
                                                            <p className='text-xs font-semibold'>Secret token *</p>
                                                            <div className='flex items-center gap-2 mt-1 relative'>
                                                                <input
                                                                    type={secretShow ? "text" : "password"}
                                                                    placeholder='Enter your secret token'
                                                                    className='w-full mt-1 border border-gray-200 rounded p-2 text-xs outline-none text-gray-600 font-semibold'
                                                                    value={data.secret_token}
                                                                    onChange={(e) => setData({ ...data, secret_token: e.target.value })}
                                                                />
                                                                {
                                                                    secretShow ?
                                                                        <LuEye className='absolute right-24 top-3.5 cursor-pointer' onClick={() => setSecretShow(!secretShow)} /> :
                                                                        <IoEyeOff className='absolute right-24 top-3.5 cursor-pointer' onClick={() => setSecretShow(!secretShow)} />
                                                                }
                                                                <button
                                                                    onClick={generateToken}
                                                                    className='mt-1 bg-yellow-50 border border-yellow-200 rounded text-yellow-600 px-3 py-2 text-xs font-semibold cursor-pointer'
                                                                >
                                                                    Generate
                                                                </button>
                                                            </div>
                                                        </div>
                                                        {
                                                            data.authentication_type === "signature" && (
                                                                <div className='mt-5'>
                                                                    <p className='text-xs font-semibold'>Signature Header Name *</p>
                                                                    <input type="text"
                                                                        placeholder='Enter your signature header name'
                                                                        className='w-full mt-1 border border-gray-200 rounded p-2 text-xs outline-none text-gray-600 font-semibold'
                                                                        value={data.signature_header_name}
                                                                        onChange={(e) => setData({ ...data, signature_header_name: e.target.value })}
                                                                    />
                                                                    <p className='text-[10px] text-gray-500 mt-1'>
                                                                        The header name we will use to send the signature in the webhook request.
                                                                    </p>
                                                                </div>
                                                            )
                                                        }
                                                    </div>
                                                )
                                            }
                                        </div>
                                    </section>
                                </>
                            )
                        }


                        {/* Payload Schema table and Preview */}
                        <section className='content__card'>
                            <div className='flex items-center justify-between w-full'>
                                <div className='flex items-center gap-2'>
                                    <div className='w-7 h-7 bg-yellow-50 p-1 flex items-center justify-center rounded'>
                                        <MdDataObject className='text-yellow-500' size={16} />
                                    </div>
                                    <div>
                                        <p className='text-sm font-semibold'>Expected Payload Schema</p>
                                        <p className="text-[10px] text-gray-500">
                                            Define the structure of the data you expect to receive in the webhook payload.
                                        </p>
                                    </div>
                                </div>
                                <button
                                    className='text-xs bg-blue-50 border border-blue-100 text-blue-600 px-3 py-1 rounded font-semibold cursor-pointer'
                                    onClick={() => { setPayloadData(EMPTY_FIELD); setPayloadDrawer(true); }}
                                >
                                    + Add Fields
                                </button>
                            </div>

                            {/* Table Start here */}
                            <div className='w-full overflow-x-auto text-xs mt-6'>
                                <table className='webhook__payload__table'>
                                    <thead className='bg-gray-100'>
                                        <tr>
                                            <td width={'3%'}></td>
                                            <td className='font-semibold'>Field Label</td>
                                            <td className='font-semibold'>Field Name</td>
                                            <td className='font-semibold'>Type</td>
                                            <td className='font-semibold'>Required</td>
                                            <td className='font-semibold'>Placeholder / Question</td>
                                            <td className='font-semibold' align='center'>Action</td>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {
                                            data.payload?.map((p, index) => {
                                                return (
                                                    <tr
                                                        key={p.field_name + index}
                                                        draggable
                                                        onDragStart={() => setDragIndex(index)}
                                                        onDragOver={(e) => e.preventDefault()}
                                                        onDrop={() => handleDrop(index)}
                                                        onDragEnd={() => setDragIndex(null)}
                                                        className={dragIndex === index ? "cursor-grabing " : "cursor-grab payload-tr"}

                                                    >
                                                        <td><RxDragHandleDots2 /></td>
                                                        <td>{p.field_label}</td>
                                                        <td>{p.field_name}</td>
                                                        <td>
                                                            <span className={`capitalize badge badge-blue`}>
                                                                {p.type}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <span className={`capitalize badge  ${p.is_required === 'yes' ? 'badge-green' : 'badge-red'}`}>
                                                                {p.is_required}
                                                            </span>
                                                        </td>
                                                        <td>{p.placeholder || '-'}</td>
                                                        <td align='center'>
                                                            <div className='flex items-center justify-center gap-4'>
                                                                <div className='cursor-pointer'
                                                                    onClick={() => {
                                                                        setPayloadData(editField(p, index));
                                                                        setPayloadDrawer(true);
                                                                    }}
                                                                >
                                                                    <MdEdit
                                                                        className='text-teal-600'
                                                                        size={15}
                                                                    />
                                                                </div>
                                                                <div className='cursor-pointer'
                                                                    onClick={() => deletePayloadData(index)}
                                                                >
                                                                    <FaRegTrashCan
                                                                        className='text-red-400'
                                                                        size={15}
                                                                    />
                                                                </div>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                )
                                            })
                                        }
                                    </tbody>
                                </table>
                            </div>
                            <div className="space-y-1 mt-2">
                                <div className="flex items-center gap-1">
                                    <RiInformation2Fill className="text-gray-400" size={13} />
                                    <p className="text-[11px] text-gray-500">
                                        At least one field is required.
                                    </p>
                                </div>

                                <div className="flex items-center gap-1">
                                    <RiInformation2Fill className="text-gray-400" size={13} />
                                    <p className="text-[11px] text-gray-500">
                                        Drag and drop rows to change the order of the form fields.
                                    </p>
                                </div>
                            </div>

                            {/* Code Preview*/}
                            <div className='w-full mt-4 bg-gray-50 rounded-md p-3 border border-gray-100'>
                                <div className='w-full flex items-center justify-between'>
                                    <p className='font-bold'>Payload Preview</p>

                                    <button
                                        className='bg-blue-50 hover:bg-blue-100 border border-blue-400 text-blue-600 text-xs px-2 py-1 rounded cursor-pointer'
                                        onClick={() => reloadPayloadPreview(data.payload)}
                                    >
                                        <AiOutlineReload className='inline' size={14} /> Refresh
                                    </button>
                                </div>
                                <SyntaxHighlighter
                                    language="json"
                                    style={coldarkDark}
                                    showLineNumbers
                                    customStyle={{
                                        fontSize: "14px",
                                        borderRadius: 0,
                                        background: 'none'
                                    }}
                                    lineNumberStyle={{
                                        fontStyle: "normal",
                                        background: 'none',
                                        fontSize: '12px'
                                    }}
                                >
                                    {JSON.stringify(payloadPreview, null, 2)}
                                </SyntaxHighlighter>
                                <p className='text-xs text-gray-600'>
                                    This is the sample payload based on the schema above
                                </p>
                            </div>
                            <div className='flex items-center justify-end  mt-3 gap-4'>
                                {
                                    data.payload_format === "json" && data.data_destination === 'extranal' && (
                                        <label
                                            className='bg-teal-50 flex select-none items-center border-teal-500 rounded text-xs border px-1.5 py-1 text-teal-500 font-semibold cursor-pointer'>
                                            <input
                                                type='checkbox'
                                                className='mr-2'
                                                checked={data.is_mapped}
                                                onChange={(e) => {
                                                    setData({ ...data, is_mapped: e.target.checked })
                                                }}

                                            />
                                            <BsFiletypeJson className='inline-block mr-1 ' />
                                            Map with another JSON
                                        </label>
                                    )
                                }
                            </div>
                        </section>

                        {/* Payload Mapping */}
                        {
                            data.is_mapped && (
                                <section className='content__card'>
                                    <div className='flex items-center gap-2'>
                                        <div className='w-7 h-7 bg-blue-50 p-1 flex items-center justify-center rounded'>
                                            <RiMindMap className='text-blue-500' size={16} />
                                        </div>
                                        <div>
                                            <p className='text-sm font-semibold inline'>Payload Mapping</p>
                                            <p className='inline text-xs bg-gray-100 border rounded p-1 ml-2'>
                                                Map system JSON to your own JSON structure</p>
                                        </div>
                                    </div>
                                    <p className='text-[10px] text-gray-400 mt-1 block '>
                                        Map the system provided data (left) to the JSON structure required by your webhook (right)
                                    </p>
                                    <div className='w-full mt-4 flex flex-col md:flex-row gap-3 rounded'>
                                        {/* Payload Structure */}
                                        <div className='border rounde w-full md:w-[50%] rounded overflow-hidden'>
                                            <div className='px-2 py-3 bg-blue-50 border-b flex items-center justify-between'>
                                                <p className='font-semibold text-xs'>
                                                    Your Payload Structure (Define)
                                                </p>

                                                <button
                                                    onClick={() => {
                                                        try {
                                                            const fields = getUserPayloadStructure(
                                                                userRawPayload, data.user_raw_payload, userStructurePayload
                                                            );
                                                            setUserStructurePayload(fields);
                                                            setData(prev => ({ ...prev, user_raw_payload: userRawPayload }));
                                                        } catch {
                                                            showToast({ message: "Enter a valid JSON object or array.", type: "error" });
                                                        }
                                                    }}
                                                    className='text-blue-500 font-semibold text-xs px-2 py-1 rounded bg-blue-100 hover:bg-blue-200 border border-blue-400 cursor-pointer'
                                                >
                                                    Load JSON
                                                </button>
                                            </div>
                                            <Suspense
                                                fallback={
                                                    <div className="h-87.5 flex items-center justify-center bg-gray-100">
                                                        <p className="text-sm text-gray-500">Loading editor...</p>
                                                    </div>
                                                }
                                            >
                                                <AceEditor
                                                    mode="json"
                                                    setOptions={{ useWorker: false }}
                                                    theme="monokai"
                                                    onChange={setUserRawPayload}
                                                    value={userRawPayload}
                                                    name="userPayload"
                                                    editorProps={{ $blockScrolling: true }}
                                                    height="350px"
                                                    width="100%"
                                                />
                                            </Suspense>
                                        </div>

                                        {/* Mapped JSON */}
                                        <div className='border rounded w-full'>
                                            <div className='px-2 py-3 bg-blue-50 border-b'>
                                                <p className='font-semibold text-xs'>
                                                    Mapped JSON
                                                </p>
                                            </div>

                                            <div className='flex flex-col max-h-87.5 overflow-y-auto'>
                                                {
                                                    userStructurePayload && (
                                                        <div className='p-2 font-semibold'>
                                                            <RiBracesFill className='text-blue-400 inline mr-1' />
                                                            <span className='text-gray-500 text-xs'>
                                                                Root
                                                            </span>
                                                        </div>
                                                    )
                                                }

                                                {
                                                    userStructurePayload?.map((p, i) => {

                                                        return (
                                                            <div key={i}
                                                                className={`
                                                                    border-b p-1.5 px-3 flex items-center justify-between font-mono
                                                                    pr-2 bg-[#F1F5F9] ${p.type !== "object" && p.type !== "array" && 'hover:bg-blue-50'} 
                                                                `}
                                                                style={{ paddingLeft: `${12 + Number(p.depth) * 12}px` }}
                                                            >
                                                                {
                                                                    p.type === "object" || p.type === "array" ? (
                                                                        <div>
                                                                            {
                                                                                p.type === "object" ?
                                                                                    <RiBracesFill className='text-blue-400 inline' /> :
                                                                                    <MdOutlineDataArray className='text-blue-400 inline' />
                                                                            }
                                                                            <span className='text-sm ml-1'>{p.field_name}</span>
                                                                        </div>
                                                                    ) : (
                                                                        <div>
                                                                            <span className='badge badge-yellow uppercase'>{p.type}</span>
                                                                            <span className='text-sm ml-1.5'>{p.field_name}</span>
                                                                        </div>
                                                                    )
                                                                }


                                                                <div className='flex items-center gap-3'>
                                                                    {
                                                                        p.type !== "object" && p.type !== "array" && (
                                                                            <select
                                                                                className='border bg-white outline-none rounded text-xs p-1 py-1.5 w-37.5'
                                                                                onChange={(e) => {
                                                                                    onJsonMapOptionChange(i, e.target.value)
                                                                                }}
                                                                                value={isFieldMapping(p) ? `field:${p.map_with}` : p.map_with}
                                                                            >
                                                                                {
                                                                                    data.payload.map(({ field_name: op }, i) => {
                                                                                        return (
                                                                                            <option value={`field:${op}`} key={i}>{op}</option>
                                                                                        )
                                                                                    })
                                                                                }
                                                                                <option value="other">Other</option>
                                                                                <option value="timestamp">Timestamp</option>
                                                                                <option value="">Empty</option>
                                                                            </select>
                                                                        )
                                                                    }

                                                                    {
                                                                        !isFieldMapping(p) && p.map_with === "other" && (
                                                                            <input
                                                                                type='text'
                                                                                className='border bg-white outline-none rounded text-xs p-1 py-1.5 w-37.5'

                                                                                onChange={(e) => {
                                                                                    const value = e.target.value;
                                                                                    setUserStructurePayload(prev => prev.map((field, index) =>
                                                                                        index === i ? { ...field, default_value: value } : field));
                                                                                }}
                                                                                value={p.default_value}
                                                                            />
                                                                        )
                                                                    }

                                                                    {
                                                                        !isFieldMapping(p) && p.map_with === "timestamp" && (
                                                                            <select
                                                                                className="border bg-white outline-none rounded text-xs p-1 py-1.5 w-37.5"

                                                                                onChange={(e) => {
                                                                                    const value = e.target.value;
                                                                                    setUserStructurePayload(prev => prev.map((field, index) =>
                                                                                        index === i ? { ...field, default_value: value } : field));
                                                                                }}
                                                                                value={p.default_value}
                                                                            >
                                                                                <option value="date">Date — YYYY-MM-DD</option>
                                                                                <option value="time">Time — HH:mm:ss</option>
                                                                                <option value="datetime-local">Date & Time — YYYY-MM-DDTHH:mm:ss</option>
                                                                                <option value="iso">ISO 8601 — 2026-08-20T22:30:00.000Z</option>
                                                                            </select>
                                                                        )
                                                                    }

                                                                </div>
                                                            </div>
                                                        )
                                                    })
                                                }
                                            </div>
                                        </div>
                                    </div>
                                </section>
                            )
                        }

                        {/* Form Flow */}
                        <section className='content__card'>
                            <div className='flex items-center gap-2'>
                                <div className='w-7 h-7 bg-blue-50 p-1 flex items-center justify-center rounded'>
                                    <TiFlowMerge className='text-blue-500' size={16} />
                                </div>
                                <p className='text-sm font-semibold'>Form Flow</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                                <div className='w-full'>
                                    <p className='text-xs font-semibold'>
                                        Select how this field will be displayed to users *
                                    </p>

                                    <div className="mt-3 flex items-start gap-2">
                                        <input
                                            type="radio"
                                            name="formFlow"
                                            id="formFlow1"
                                            value="0"
                                            checked={data.form_flow === "0"}
                                            onChange={(e) =>
                                                setData({
                                                    ...data,
                                                    form_flow: e.target.value,
                                                })
                                            }
                                        />

                                        <label htmlFor='formFlow1'>
                                            <p className="text-xs font-semibold">
                                                One Question at a Time
                                            </p>
                                            <p className="text-[10px] text-gray-500">
                                                Display one question at a time for a guided experience.
                                            </p>
                                        </label>
                                    </div>

                                    {/* Entier form */}
                                    <div className="mt-3 flex items-start gap-2">
                                        <input
                                            type="radio"
                                            name="formFlow"
                                            id="formFlow2"
                                            value="1"
                                            checked={data.form_flow === "1"}
                                            onChange={(e) =>
                                                setData({
                                                    ...data,
                                                    form_flow: e.target.value,
                                                })
                                            }
                                        />

                                        <label htmlFor='formFlow2'>
                                            <p className="text-xs font-semibold">Show Entire Form</p>
                                            <p className="text-[10px] text-gray-500">
                                                Display all questions together in a single form.
                                            </p>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Additional Headers */}
                        {
                            data.data_destination === "extranal" && (
                                <section className='content__card'>
                                    <div className='flex items-center justify-between w-full'>
                                        <div className='flex items-center gap-2'>
                                            <div className='w-7 h-7 bg-teal-100 p-1 flex items-center justify-center rounded'>
                                                <MdOutlineHPlusMobiledata className='text-teal-500' size={16} />
                                            </div>
                                            <div>
                                                <p className='text-sm font-semibold'>
                                                    Additional Headers
                                                    <span className='text-[10px] ml-1 text-gray-500'>(Optional)</span>
                                                </p>
                                            </div>
                                        </div>
                                        <button
                                            className='text-xs bg-blue-50 border border-blue-100 text-blue-600 px-3 py-1 rounded font-semibold cursor-pointer'
                                            onClick={() => { setHeaderData(EMPTY_HEADER); setHeaderDrawer(true); }}
                                        >
                                            + Add Header
                                        </button>
                                    </div>

                                    {/* Table Start here */}
                                    <div className='w-full overflow-x-auto text-xs mt-6'>
                                        <table className='webhook__payload__table'>
                                            <thead className='bg-gray-100'>
                                                <tr>
                                                    <td className='font-semibold'>Header Name</td>
                                                    <td className='font-semibold'>Header Value</td>
                                                    <td className='font-semibold' align='center'>Action</td>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {
                                                    data.header?.map((h, index) => {
                                                        return (
                                                            <tr key={h.header_name}>
                                                                <td className='py-2 px-3'>{h.header_name}</td>
                                                                <td>{h.header_value}</td>
                                                                <td align='center'>
                                                                    <div className='flex items-center justify-center gap-4'>
                                                                        <div className='cursor-pointer'
                                                                            onClick={() => {
                                                                                setHeaderData({ ...h, index });
                                                                                setHeaderDrawer(true);
                                                                            }}
                                                                        >
                                                                            <MdEdit
                                                                                className='text-teal-600'
                                                                                size={15}
                                                                            />
                                                                        </div>
                                                                        <div className='cursor-pointer'
                                                                            onClick={() => deleteHeaderData(index)}
                                                                        >
                                                                            <FaRegTrashCan
                                                                                className='text-red-400'
                                                                                size={15}
                                                                            />
                                                                        </div>
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        )
                                                    })
                                                }
                                            </tbody>
                                        </table>
                                    </div>
                                </section>
                            )
                        }

                        {/* Save section */}
                        <section className='content__card flex items-center justify-end'>
                            <div className='flex items-center gap-4'>
                                <button
                                    className='text-xs px-3 py-2 rounded bg-teal-400 hover:bg-teal-300 text-white cursor-pointer'
                                    onClick={() => navigate(-1)}
                                >
                                    <IoArrowBackOutline className='inline mr-1' size={16} />
                                    Back
                                </button>
                                <button
                                    className='flex items-center gap-1 text-xs px-3 py-2 rounded bg-green-400 hover:bg-green-300 text-white cursor-pointer'
                                    onClick={saveWebhook}
                                    disabled={loading || !ready}
                                >
                                    {loading ? <Loading /> : <FaRegSave size={16} />}
                                    Save Webhook
                                </button>
                            </div>
                        </section>
                    </main>
                </div>
            </div >

            {/* ================= [Payload Drawer] =============== */}
            {/* ================================================== */}
            <Drawer
                direction="right"
                open={payloadDrawer}
                onOpenChange={setPayloadDrawer}
                modal={true}
                dismissible={true}
            >
                {/* Scoped overlay override — only affects this drawer instance */}
                <style>{`
                [data-vaul-overlay] {
                    background-color: rgba(0, 0, 0, 0.2) !important;
                    backdrop-filter: none !important;
                }
            `}</style>

                <DrawerContent
                    className="w-95 max-w-[90vw] "
                    style={{
                        position: "fixed",
                        top: 0,
                        right: 0,
                        bottom: 0,
                        left: "auto",
                        height: "100vh",
                        margin: 0,
                        borderRadius: "8px 0 0 8px",
                    }}
                >
                    <DrawerHeader className="text-left">
                        <DrawerTitle>{payloadData.index === null ? "Add Field" : "Edit Field"}</DrawerTitle>
                        <DrawerDescription>
                            Define the field for this item.
                        </DrawerDescription>
                    </DrawerHeader>

                    <div className="flex flex-col gap-4 overflow-y-auto px-4 py-2">
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="field-label" className="text-sm font-medium">
                                Field Label
                            </label>
                            <input
                                id="field-label"
                                type="text"
                                placeholder="e.g. Batch Number"
                                value={payloadData.field_label ?? ''}
                                onChange={(e) => setPayloadData({ ...payloadData, field_label: e.target.value })}
                                className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            />
                            {
                                payloadData.field_label === null && (
                                    <small className='text-xs text-red-400 italic'>
                                        *Field label is required
                                    </small>
                                )
                            }
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="field-name" className="text-sm font-medium">
                                Field Name
                            </label>
                            <input
                                id="field-name"
                                type="text"
                                placeholder="e.g. batch_number"
                                value={payloadData.field_name ?? ''}
                                onChange={(e) => setPayloadData({ ...payloadData, field_name: e.target.value })}
                                className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            />
                            {
                                payloadData.field_name === null && (
                                    <small className='text-xs text-red-400 italic'>
                                        *Field name is required
                                    </small>
                                )
                            }
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="Placeholder" className="text-sm font-medium">
                                Placeholder / Question
                            </label>
                            <input
                                id="Placeholder"
                                type="text"
                                placeholder="e.g. Please enter batch number"
                                value={payloadData.placeholder ?? ''}
                                onChange={(e) => setPayloadData({ ...payloadData, placeholder: e.target.value })}
                                className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            />
                            {
                                payloadData.placeholder === null && (
                                    <small className='text-xs text-red-400 italic'>
                                        *Placeholder is required
                                    </small>
                                )
                            }
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="type" className="text-sm font-medium">
                                Type
                            </label>
                            <select
                                id="type"
                                value={payloadData.type}
                                onChange={(e) => setPayloadData({
                                    ...payloadData, ...EMPTY_FIELD_OPTIONS, type: e.target.value,
                                    set_of_value: MULTI_FIELDS.includes(e.target.value) ? payloadData.set_of_value : ''
                                })}
                                className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            >
                                {
                                    INPUT_FIELDS.map(f => (
                                        <option key={f} value={f}>
                                            {f.replace(/-/g, " ").replace(/\b\w/g, (char) => char.toUpperCase())}
                                        </option>
                                    ))
                                }
                            </select>
                        </div>
                        {
                            MULTI_FIELDS.includes(payloadData.type) && (
                                <div className="flex flex-col gap-1.5">
                                    <label htmlFor="default-value" className="text-sm font-medium">
                                        Data Set
                                    </label>

                                    <textarea
                                        id="default-value"
                                        placeholder={"One value per line  Example:\nOption 1\nOption 2\nOption 3"}
                                        value={payloadData.set_of_value ?? ''}
                                        onChange={(e) =>
                                            setPayloadData({
                                                ...payloadData,
                                                set_of_value: e.target.value,
                                            })
                                        }
                                        rows={4}
                                        className="min-h-25 rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none resize-y focus-visible:ring-1 focus-visible:ring-ring"
                                    />

                                    {
                                        payloadData.set_of_value === null && (
                                            <small className='text-xs text-red-400 italic'>
                                                *Set of Value is required
                                            </small>
                                        )
                                    }
                                </div>
                            )
                        }

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="required" className="text-sm font-medium">
                                Required
                            </label>
                            <select
                                id="required"
                                value={payloadData.is_required}
                                onChange={(e) => setPayloadData({ ...payloadData, is_required: e.target.value })}
                                className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            >
                                <option value="yes">Yes</option>
                                <option value="no">No</option>
                            </select>
                        </div>

                        {
                            payloadData.type === "file" && (
                                <>
                                    <div className="flex flex-col gap-1.5">
                                        <label htmlFor="fileType" className="text-sm font-medium">
                                            File Types <span className='text-[11px] text-gray-600'>Separate using coma( , )</span>
                                        </label>
                                        <input
                                            id="fileType"
                                            type="text"
                                            placeholder="e.g: jpg, png, jpeg, pdf"
                                            value={payloadData.file_type ?? ''}
                                            onChange={(e) => setPayloadData({ ...payloadData, file_type: e.target.value })}
                                            className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <label htmlFor="fileSize" className="text-sm font-medium">
                                            Max File Size <span className='text-[11px] text-gray-600'>In KB</span>
                                        </label>
                                        <input
                                            id="fileSize"
                                            type="text"
                                            placeholder="e.g: 200"
                                            value={payloadData.file_size ?? ''}
                                            onChange={(e) => setPayloadData({ ...payloadData, file_size: e.target.value })}
                                            className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                        />
                                    </div>
                                </>
                            )
                        }


                        {
                            //#region Min&Max Validation
                        }
                        {
                            !['radio', 'select', 'multi-select', 'file', 'checkbox'].includes(payloadData.type) && (
                                <>
                                    <div className="flex flex-col gap-1.5">
                                        <label htmlFor="minSize" className="text-sm font-medium">
                                            Min {
                                                (payloadData.type === 'text' || payloadData.type === 'number') ? 'Len' :
                                                    payloadData.type === 'date' ? 'Date' : payloadData.type === 'time' ?
                                                        'Time' : payloadData.type === 'date-time' ? "Date Time" : ''
                                            }
                                        </label>

                                        <input
                                            id="minSize"
                                            type={
                                                (payloadData.type === 'text' || payloadData.type === 'number') ? 'number' :
                                                    payloadData.type === 'date' ? 'date' : payloadData.type === 'time' ?
                                                        'time' : payloadData.type === 'date-time' ? "datetime-local" : 'text'
                                            }
                                            value={payloadData['min_' + limitKey] ?? ''}
                                            onChange={e => setPayloadData({ ...payloadData, ['min_' + limitKey]: e.target.value })}
                                            className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <label htmlFor="maxSize" className="text-sm font-medium">
                                            Max {
                                                (payloadData.type === 'text' || payloadData.type === 'number') ? 'Len' :
                                                    payloadData.type === 'date' ? 'Date' : payloadData.type === 'time' ?
                                                        'Time' : payloadData.type === 'date-time' ? "Date Time" : ''
                                            }
                                        </label>

                                        <input
                                            id="maxSize"
                                            type={
                                                (payloadData.type === 'text' || payloadData.type === 'number') ? 'number' :
                                                    payloadData.type === 'date' ? 'date' : payloadData.type === 'time' ?
                                                        'time' : payloadData.type === 'date-time' ? "datetime-local" : 'text'
                                            }
                                            value={payloadData['max_' + limitKey] ?? ''}
                                            onChange={e => setPayloadData({ ...payloadData, ['max_' + limitKey]: e.target.value })}
                                            className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                        />
                                    </div>
                                </>
                            )
                        }
                    </div>

                    <DrawerFooter className="flex-row justify-end gap-4 border-t">
                        <DrawerClose asChild>
                            <button className='bg-red-400 px-3 py-1.5 text-white text-sm rounded cursor-pointer'>
                                Cancel
                            </button>
                        </DrawerClose>
                        <button
                            className='bg-blue-500 px-3 py-1.5 text-white text-sm rounded cursor-pointer'
                            onClick={addPayloadData}
                        >
                            Save
                        </button>
                    </DrawerFooter>
                </DrawerContent>
            </Drawer>

            {/* ================= [Header Drawer] =============== */}
            {/* ================================================== */}
            <Drawer
                direction="right"
                open={headerDrawer}
                onOpenChange={setHeaderDrawer}
                modal={true}
                dismissible={true}
            >
                {/* Scoped overlay override — only affects this drawer instance */}
                <style>{`
                [data-vaul-overlay] {
                    background-color: rgba(0, 0, 0, 0.2) !important;
                    backdrop-filter: none !important;
                }
            `}</style>

                <DrawerContent
                    className="w-95 max-w-[90vw] "
                    style={{
                        position: "fixed",
                        top: 0,
                        right: 0,
                        bottom: 0,
                        left: "auto",
                        height: "100vh",
                        margin: 0,
                        borderRadius: "8px 0 0 8px",
                    }}
                >
                    <DrawerHeader className="text-left">
                        <DrawerTitle>{headerData.index === null ? "Add Header" : "Edit Header"}</DrawerTitle>
                        <DrawerDescription>
                            Define the header name and value.
                        </DrawerDescription>
                    </DrawerHeader>

                    <div className="flex flex-col gap-4 overflow-y-auto px-4 py-2">
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="field-name" className="text-sm font-medium">
                                Header Name
                            </label>
                            <input
                                id="field-name"
                                type="text"
                                placeholder="Header Name"
                                value={headerData.header_name ?? ''}
                                onChange={(e) => setHeaderData({ ...headerData, header_name: e.target.value })}
                                className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            />
                            {
                                headerData.header_name === null && (
                                    <small className='text-xs text-red-400 italic'>
                                        *Header name is required
                                    </small>
                                )
                            }
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="default-value" className="text-sm font-medium">
                                Value
                            </label>
                            <input
                                id="default-value"
                                type="text"
                                placeholder="Header Value"
                                value={headerData.header_value ?? ''}
                                onChange={(e) => setHeaderData({ ...headerData, header_value: e.target.value })}
                                className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            />
                            {
                                headerData.header_value === null && (
                                    <small className='text-xs text-red-400 italic'>
                                        *Header value is required
                                    </small>
                                )
                            }
                        </div>
                    </div>

                    <DrawerFooter className="flex-row justify-end gap-4 border-t">
                        <DrawerClose asChild>
                            <button className='bg-red-400 px-3 py-1.5 text-white text-sm rounded cursor-pointer'>
                                Cancel
                            </button>
                        </DrawerClose>
                        <button
                            className='bg-blue-500 px-3 py-1.5 text-white text-sm rounded cursor-pointer'
                            onClick={addHeaderData}
                        >
                            Save
                        </button>
                    </DrawerFooter>
                </DrawerContent>
            </Drawer>

            <Toast
                message={toast.message}
                type={toast.type}
                isVisible={toast.isVisible}
                onClose={hideToast}
            />
        </>
    )
}

export default AddWebhook;
