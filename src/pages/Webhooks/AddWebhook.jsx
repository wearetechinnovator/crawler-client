import Navbar from '@/components/Navbar'
import Sidebar from '@/components/Sidebar'
import { Switch } from '@/components/ui/switch';
import React, { use, useEffect, useState } from 'react';
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { coldarkDark } from "react-syntax-highlighter/dist/esm/styles/prism";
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
import Cookies from 'js-cookie';
import Loading from '../../components/Loading'


import { FaCode, FaLink } from 'react-icons/fa6';
import { RiBracesFill, RiInformation2Fill, RiMindMap } from "react-icons/ri";
import { LuFileJson } from "react-icons/lu";
import { FaWpforms } from "react-icons/fa6";
import { LuShieldEllipsis } from "react-icons/lu";
import { LuEye } from "react-icons/lu";
import { MdDataObject, MdOutlineDataArray } from "react-icons/md";
import { MdEdit } from "react-icons/md";
import { FaRegTrashCan } from "react-icons/fa6";
import { AiOutlineReload } from "react-icons/ai";
import { MdOutlineHPlusMobiledata } from "react-icons/md";
import { FaRegSave } from "react-icons/fa";
import { IoEyeOff } from "react-icons/io5";
import { IoArrowBackOutline } from "react-icons/io5";
import { TiFlowMerge } from "react-icons/ti";
import { RxDragHandleDots2 } from "react-icons/rx";
import { RiAiGenerate2 } from "react-icons/ri";

import { getHook, saveHook, updateHook, generateDes } from '@/api/webhook';
import { BsFiletypeJson } from 'react-icons/bs';
import ExportPayloadDialog from '@/components/ExportPayloadDialog';
import AceEditor from "react-ace";

import "ace-builds/src-noconflict/mode-java";
import "ace-builds/src-noconflict/theme-github";
import "ace-builds/src-noconflict/theme-monokai";
import "ace-builds/src-noconflict/ext-language_tools";
import { getUserPayloadStructure } from '@/helper/getUserPayloadStructure';
import { isValidJSON } from '@/helper/validators';





const INPUT_FIELDS = [
    "text", "number", "date", "time", "date-time", "file",
    "select", "multi-select", "checkbox", "radio"
];
const MULTI_FIELDS = ['select', 'multi-select', 'radio', 'checkbox'];
const HTTP_METHOD = ['post', 'patch', 'put'];
const AddWebhook = ({ mode }) => {
    const token = Cookies.get("crawlid");
    const { id } = useParams(); //Webhook id
    const { toast, showToast, hideToast } = useToast();
    const propertyId = localStorage.getItem('current-prop');
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [secretShow, setSecretShow] = useState(true);
    const [payloadData, setPayloadData] = useState({
        field_name: '', type: 'text', is_required: 'no', placeholder: '',
        index: null, field_label: '', set_of_value: "", file_type: '', file_size: null,
        min_date: null, max_date: null, min_len: null, max_len: null
    })
    const [payloadPreview, setPayloadPreview] = useState({})
    const [headerData, setHeaderData] = useState({
        header_name: '', header_value: '', index: null
    })
    const [data, setData] = useState({
        webhook_name: '', description: '', status: 'true',
        webhook_url: '', http_method: 'post', payload_format: 'json',
        authentication_type: 'signature', secret_token: '', signature_header_name: 'X-CrawlBot',
        payload: [], header: [], form_flow: '1', is_mapped: false
    })
    const [payloadDrawer, setPayloadDrawer] = useState(false);
    const [headerDrawer, setHeaderDrawer] = useState(false);
    const [dragIndex, setDragIndex] = useState(null);
    const [payloadDialog, setPayloadDialog] = useState(false)
    const [userRawPayload, setUserRawPayload] = useState(null);
    const [userStructurePayload, setUserStructurePayload] = useState(null);


    // Get Data for `Edit Mode`;
    useEffect(() => {
        if (!mode === "edit" || !id) return;

        (async () => {
            try {
                const { res, status } = await getHook(id);
                if (status !== 200 || res.err) {
                    showToast({ message: res.err, type: 'error' });
                    return;
                }

                setData(res.data)

                // Set Preview
                const payload = res.data.payload;
                const preview = payload.reduce((acc, p) => {
                    acc[p.field_name] = p.default ? p.default : "";
                    return acc;
                }, {});
                setPayloadPreview(preview);

                // if (res.data?.user_raw_payload) {
                //     const rawStructure =  buildNestedJson(JSON.parse(res.data?.mapped_json))
                //     setUserRawPayload(JSON.stringify(rawStructure));
                // }

                setUserRawPayload(res.data?.user_raw_payload);

                if (res.data?.mapped_json)
                    setUserStructurePayload(JSON.parse(res.data?.mapped_json));

            } catch (err) {
                showToast({
                    message: "Something went wrong, data not fetch",
                    type: 'error'
                });
                return;
            }
        })()
    }, [mode])

    const addPayloadData = () => {
        if (payloadData.field_name === "") {
            setPayloadData({ ...payloadData, field_name: null });
            return;
        }

        if (payloadData.field_label === "") {
            setPayloadData({ ...payloadData, field_label: null });
            return;
        }

        if (payloadData.type === "") {
            setPayloadData({ ...payloadData, type: null });
            return;
        }

        if (MULTI_FIELDS.includes(payloadData.type) && payloadData.set_of_value === "") {
            setPayloadData({ ...payloadData, set_of_value: null });
            return;
        }

        if (payloadData.placeholder === "") {
            setPayloadData({ ...payloadData, placeholder: null });
            return;
        }


        if (payloadData.index === null) {
            setData(prev => ({
                ...prev,
                payload: [...prev.payload, payloadData]
            }));
        } else {
            setData(prev => ({
                ...prev,
                payload: prev.payload.map((item, index) =>
                    index === payloadData.index
                        ? payloadData
                        : item
                )
            }));
        }

        if (payloadData.index !== null) setPayloadDrawer(false);


        setPayloadData({
            field_name: '', type: 'text', is_required: 'no', placeholder: '',
            index: null, field_label: '', set_of_value: "", file_type: '', file_size: null,
            min_date: null, max_date: null, min_len: null, max_len: null
        });
    };

    const deletePayloaData = async (idx) => {
        setData(pv => {
            return {
                ...pv,
                payload: pv.payload.filter((_, i) => i !== idx)
            }
        })
    }

    const addHeaderData = () => {
        if (headerData.header_name === "") {
            setHeaderData({ ...headerData, header_name: null });
            return;
        } else if (headerData.header_value === "") {
            setHeaderData({ ...headerData, header_value: null });
            return;
        }


        if (headerData.index === null) {
            setData(prev => ({
                ...prev,
                header: [...prev.header, headerData]
            }));
        } else {
            setData(prev => ({
                ...prev,
                header: prev.header.map((item, index) =>
                    index === headerData.index
                        ? headerData
                        : item
                )
            }));
        }

        if (headerData.index !== null) setHeaderDrawer(false);

        setHeaderData({
            header_name: '', header_value: '', index: null
        });
    };

    const deleteHeaderData = async (idx) => {
        setData(pv => {
            return {
                ...pv,
                header: pv.header.filter((_, i) => i !== idx)
            }
        })
    }

    const reloadPayloadPreview = async () => {
        const payload = data.payload;
        const preview = payload.reduce((acc, p) => {
            acc[p.field_name] = p.default ? p.default : "";
            return acc;
        }, {});

        setPayloadPreview(preview);
    };

    function generateToken() {
        const len = 32
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ@$%&_abcdefghijklmnopqrstuvwxyz0123456789';
        let secret = '';

        for (let i = 0; i < len; i++) {
            secret += chars.charAt(Math.floor(Math.random() * chars.length));
        }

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
            if (!data[f.field]?.trim()) {
                showToast({ message: f.msg, type: 'error' });
                return false;
            }
        }

        if (data.authentication_type !== 'none' && (data.secret_token === '' || !data.secret_token)) {
            showToast({ message: "Please enter you secret token", type: 'error' });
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

        if (data.header.lengtn > 0 && data.header.some(p => !p.header_name || !p.header_value)) {
            showToast({ message: "Invalid header data", type: 'error' });
            return false;
        }

        if (data.is_mapped && (!userRawPayload || !userStructurePayload)) {
            showToast({ message: "Please map your json", type: 'error' });
            return false;
        }

        return true;
    }

    const saveWebhook = async () => {
        try {
            setLoading(true);
            if (!saveValidation()) return;

            const { res, status } = await saveHook(propertyId, {
                ...data, user_raw_payload: userRawPayload,
                mapped_json: JSON.stringify(userStructurePayload)
            });
            if (status !== 200 || res.err) {
                showToast({ message: res.err, type: 'error' });
                return;
            }

            showToast({ message: res.msg, type: 'success' });
            clearData();
            return;

        } catch (err) {
            showToast({ message: "Something went wrong", type: 'error' });
        } finally {
            setLoading(false);
        }
    }

    const updateWebhook = async () => {
        try {
            setLoading(true);
            if (!saveValidation()) return;

            const { res, status } = await updateHook(propertyId, {
                ...data, user_raw_payload: userRawPayload,
                mapped_json: JSON.stringify(userStructurePayload)
            }, id);
            if (status !== 200 || res.err) {
                showToast({ message: res.err, type: 'error' });
                return;
            }

            showToast({ message: res.msg, type: 'success' });
            return;

        } catch (err) {
            showToast({ message: "Something went wrong", type: 'error' });
        } finally {
            setLoading(false);
        }
    }

    const clearData = () => {
        setData({
            webhook_name: '', description: '', status: true,
            webhook_url: '', http_method: 'post', payload_format: 'json',
            authentication_type: 'signature', secret_token: '', signature_header_name: 'X-CrawlBot',
            payload: [], header: []
        })
        setPayloadPreview({});
    }

    const handleDrop = (dropIndex) => {
        if (dragIndex === null || dragIndex === dropIndex) return;

        const newPayload = [...data.payload];

        const draggedItem = newPayload.splice(dragIndex, 1)[0];
        newPayload.splice(dropIndex, 0, draggedItem);

        setData((prev) => ({
            ...prev,
            payload: newPayload,
        }));

        setDragIndex(null);
    };

    const generateDescription = async () => {
        try {
            setLoading(true);
            const { res, status } = await generateDes(data.description);
            if (status !== 200) {
                return showToast({ message: res.err, type: 'error' });
            }

            setData({ ...data, description: res.data });
        } catch (err) {
            return showToast({ message: "Something went wrong", type: 'error' });
        } finally {
            setLoading(false);
        }
    }

    const onJsonMapOptionChange = (idx, val) => {
        const structurePayload = [...userStructurePayload];
        structurePayload[idx].map_with = val;
        structurePayload[idx].is_empty = val === "";

        setUserStructurePayload(structurePayload);
    }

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
                                            Add Webhooks
                                        </h1>
                                        <div className=' w-6.5 h-6.5 bg-blue-50 p-1 flex items-center justify-center rounded'>
                                            <FaLink className='text-blue-500' size={20} />
                                        </div>
                                    </div>
                                    <p className='text-xs text-gray-500 mt-2'>
                                        Configure a new webhook to send data to your extranal API when event occurs.
                                    </p>
                                </div>
                            </div>
                        </section>

                        {/* Basic Information */}
                        <section className='w-full mt-4 bg-white border border-gray-100 rounded-lg shadow p-4 '>
                            <div className='flex items-center gap-2'>
                                <div className='w-7 h-7 bg-blue-50 p-1 flex items-center justify-center rounded'>
                                    <RiInformation2Fill className='text-blue-500' size={16} />
                                </div>
                                <p className='text-sm font-semibold'>Basic Information</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                                <div className='w-full'>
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
                                        <label htmlFor="webhook-name" className='text-xs font-semibold'>
                                            Status
                                        </label>

                                        <div className='flex items-center gap-2 mt-1'>
                                            <Switch
                                                checked={data.status === 'true'}
                                                onCheckedChange={(v) => {
                                                    setData({ ...data, status: v.toString() })
                                                }}
                                                className="
                                                    border-0
                                                    ring-0
                                                    focus-visible:ring-0
                                                    focus-visible:ring-offset-0
                                                    data-[state=checked]:bg-blue-500
                                                    data-[state=unchecked]:bg-gray-300
                                                "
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

                        </section>

                        {/* Endpoint Configuration */}
                        <section className='section__card'>
                            <div className='flex items-center gap-2'>
                                <div className='w-7 h-7 bg-blue-50 p-1 flex items-center justify-center rounded'>
                                    <FaLink className='text-blue-500' size={16} />
                                </div>
                                <p className='text-sm font-semibold'>Endpoint Configuration</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                                <div className='w-full'>
                                    <div>
                                        <label htmlFor="webhook-name" className='text-xs font-semibold'>
                                            Endpoint URL*
                                        </label>
                                        <input
                                            type="text"
                                            id='webhook-name'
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
                                                        application/x-www-form-urlencoded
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
                                        <label htmlFor="webhook-description" className='text-xs font-semibold'>
                                            HTTP Method
                                        </label>
                                        <span className='text-xs text-gray-500 ml-2'>(Optional)</span>
                                        <select
                                            id='webhook-description'
                                            className='w-full mt-1 border border-gray-200 rounded p-2 text-xs outline-none text-gray-600 font-semibold'
                                            value={data.http_method}
                                            onChange={(e) => setData({ ...data, http_method: e.target.value })}
                                        >
                                            {HTTP_METHOD.map((m, _) => <option value={m}>{m.toUpperCase()}</option>)}
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Authentication */}
                        <section className='section__card'>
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
                                                    secret_token: data.secret_token ? `${data.secret_token?.split(" ")[1]}` : ''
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
                                                    secret_token: data.secret_token ? `Bearer ${data.secret_token}` : ''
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

                        {/* Payload Schema table and Preview */}
                        <section className='section__card'>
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
                                    onClick={() => setPayloadDrawer(true)}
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
                                            <td className='font-semibold'>Placeholde / Question</td>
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
                                                                        setPayloadData({ ...p, index });
                                                                        setPayloadDrawer(true);
                                                                    }}
                                                                >
                                                                    <MdEdit
                                                                        className='text-teal-600'
                                                                        size={15}
                                                                    />
                                                                </div>
                                                                <div className='cursor-pointer'
                                                                    onClick={() => deletePayloaData(index)}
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
                                        onClick={reloadPayloadPreview}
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
                                {/* <button onClick={() => setPayloadDialog(true)}
                                    className='bg-blue-50 border-blue-500 rounded text-xs border px-1.5 py-1 text-blue-500 font-semibold cursor-pointer'>
                                    <FaCode className='inline-block mr-1 -mt-0.5' />
                                    Generate Data Capture Code
                                </button> */}
                                {
                                    data.payload_format === "json" && (
                                        <div
                                            onClick={() => {
                                                setData({ ...data, is_mapped: !data.is_mapped })
                                            }}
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
                                        </div>
                                    )
                                }
                            </div>
                        </section>

                        {/* Payload Mapping */}
                        {
                            data.is_mapped && (
                                <section className='section__card'>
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
                                                        if (!userRawPayload) return;
                                                        if (!isValidJSON(userRawPayload)) {
                                                            return showToast({ message: "Invalid json", type: "error" })
                                                        };

                                                        setUserStructurePayload(
                                                            getUserPayloadStructure(userRawPayload)
                                                        )
                                                    }}
                                                    className='text-blue-500 font-semibold text-xs px-2 py-1 rounded bg-blue-100 hover:bg-blue-200 border border-blue-400 cursor-pointer'
                                                >
                                                    Load JSON
                                                </button>
                                            </div>
                                            <AceEditor
                                                mode="json"
                                                theme="monokai"
                                                onChange={(v) => {
                                                    setUserRawPayload(v)
                                                }}
                                                value={userRawPayload}
                                                name="userPayload"
                                                editorProps={{ $blockScrolling: true }}
                                                height='350px'
                                                width="100%"
                                            />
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
                                                                                value={p.map_with}
                                                                            >
                                                                                {
                                                                                    Object.keys(payloadPreview).map((op, i) => {
                                                                                        return (
                                                                                            <option value={op} key={i}>{op}</option>
                                                                                        )
                                                                                    })
                                                                                }
                                                                                <option value="other">Other</option>
                                                                                <option value="timestamp">timestap</option>
                                                                                <option value="">Empty</option>
                                                                            </select>
                                                                        )
                                                                    }

                                                                    {
                                                                        p.map_with === "other" && (
                                                                            <input
                                                                                type='text'
                                                                                className='border bg-white outline-none rounded text-xs p-1 py-1.5 w-37.5'

                                                                                onChange={(e) => {
                                                                                    const structurePayload = [...userStructurePayload];
                                                                                    structurePayload[i].default_value = e.target.value;
                                                                                    setUserStructurePayload(structurePayload);
                                                                                }}
                                                                                value={p.default_value}
                                                                            />
                                                                        )
                                                                    }

                                                                    {
                                                                        p.map_with === "timestamp" && (
                                                                            <select
                                                                                className="border bg-white outline-none rounded text-xs p-1 py-1.5 w-37.5"

                                                                                onChange={(e) => {
                                                                                    const structurePayload = [...userStructurePayload];
                                                                                    structurePayload[i].default_value = e.target.value;
                                                                                    setUserStructurePayload(structurePayload);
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
                        <section className='section__card'>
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
                        <section className='section__card'>
                            <div className='flex items-center justify-between w-full'>
                                <div className='flex items-center gap-2'>
                                    <div className='w-7 h-7 bg-teal-100 p-1 flex items-center justify-center rounded'>
                                        <MdOutlineHPlusMobiledata className='text-teal-500' size={16} />
                                    </div>
                                    <div>
                                        <p className='text-sm font-semibold'>
                                            Addional Headers
                                            <span className='text-[10px] ml-1 text-gray-500'>(Optional)</span>
                                        </p>
                                    </div>
                                </div>
                                <button
                                    className='text-xs bg-blue-50 border border-blue-100 text-blue-600 px-3 py-1 rounded font-semibold cursor-pointer'
                                    onClick={() => setHeaderDrawer(true)}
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
                                                    <tr>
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

                        {/* Save section */}
                        <section className='section__card flex items-center justify-end'>
                            <div className='flex items-center gap-4'>
                                {/* <button
                                    className='text-xs px-3 py-2 rounded bg-blue-500 hover:bg-blue-400 text-white cursor-pointer'
                                >
                                    <AiOutlineReload className='inline mr-1' size={16} />
                                    Test Webhook
                                </button> */}
                                <button
                                    className='text-xs px-3 py-2 rounded bg-teal-400 hover:bg-teal-300 text-white cursor-pointer'
                                    onClick={() => navigate(-1)}
                                >
                                    <IoArrowBackOutline className='inline mr-1' size={16} />
                                    Back
                                </button>
                                <button
                                    className='flex items-center gap-1 text-xs px-3 py-2 rounded bg-green-400 hover:bg-green-300 text-white cursor-pointer'
                                    onClick={mode ? updateWebhook : saveWebhook}
                                    disabled={loading}
                                >
                                    {loading ? <Loading /> : <FaRegSave size={16} />}
                                    Save Webhook
                                </button>
                            </div>
                        </section>
                    </main>
                </div>
            </div>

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
                        <DrawerTitle>Add Field</DrawerTitle>
                        <DrawerDescription>
                            Define a new field for this item.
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
                                value={payloadData.field_label}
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
                                value={payloadData.field_name}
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
                            <label htmlFor="default-value" className="text-sm font-medium">
                                Placeholder / Question
                            </label>
                            <input
                                id="Placeholder"
                                type="text"
                                placeholder="e.g. Please enter batch number"
                                value={payloadData.placeholder}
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
                                onChange={(e) => setPayloadData({ ...payloadData, type: e.target.value })}
                                className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            >
                                {
                                    INPUT_FIELDS.map(f => (
                                        <option value={f}>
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
                                        value={payloadData.set_of_value}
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
                                            value={payloadData.file_type}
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
                                            value={payloadData.file_size}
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
                                            value={payloadData.min}
                                            onChange={(e) => {
                                                const obj = {};
                                                if (payloadData.type === 'text' || payloadData.type === 'number') {
                                                    obj.min_len = e.target.value;
                                                } else {
                                                    obj.min_date = e.target.value;
                                                }

                                                setPayloadData({
                                                    ...payloadData,
                                                    ...obj
                                                })
                                            }}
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
                                            value={payloadData.max}
                                            onChange={(e) => {
                                                const obj = {};
                                                if (payloadData.type === 'text' || payloadData.type === 'number') {
                                                    obj.max_len = e.target.value;
                                                } else {
                                                    obj.max_date = e.target.value;
                                                }

                                                setPayloadData({
                                                    ...payloadData,
                                                    ...obj
                                                })
                                            }}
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
                        <DrawerTitle>Add Header</DrawerTitle>
                        <DrawerDescription>
                            Define a new Header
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
                                value={headerData.header_name}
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
                                placeholder="Optional"
                                value={headerData.header_value}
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

            <ExportPayloadDialog
                open={payloadDialog}
                setOpen={(v) => {
                    setPayloadDialog(v)
                }}
                payload={payloadPreview}

            />

        </>
    )
}

export default AddWebhook;
