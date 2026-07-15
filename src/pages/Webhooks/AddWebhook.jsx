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
    DrawerTrigger,
} from "@/components/ui/drawer";
import { useNavigate, useParams } from 'react-router-dom';
import useToast from '@/hooks/useToast';
import Toast from '@/components/Toast';
import Cookies from 'js-cookie';
import Loading from '../../components/Loading'


import { FaLink } from 'react-icons/fa6';
import { RiInformation2Fill } from "react-icons/ri";
import { LuFileJson } from "react-icons/lu";
import { FaWpforms } from "react-icons/fa6";
import { LuShieldEllipsis } from "react-icons/lu";
import { LuEye } from "react-icons/lu";
import { MdDataObject } from "react-icons/md";
import { MdEdit } from "react-icons/md";
import { FaRegTrashCan } from "react-icons/fa6";
import { AiOutlineReload } from "react-icons/ai";
import { MdOutlineHPlusMobiledata } from "react-icons/md";
import { FaRegSave } from "react-icons/fa";
import { IoEyeOff } from "react-icons/io5";
import { IoArrowBackOutline } from "react-icons/io5";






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
        field_name: '', type: 'string', is_required: 'no', default: '', index: null
    })
    const [payloadPreview, setPayloadPreview] = useState({})
    const [headerData, setHeaderData] = useState({
        header_name: '', header_value: '', index: null
    })
    const [data, setData] = useState({
        webhook_name: '', description: '', status: 'true',
        webhook_url: '', http_method: 'post', payload_format: 'json',
        authentication_type: 'signature', secret_token: '', signature_header_name: 'X-CrawlBot',
        payload: [], header: []
    })
    const [payloadDrawer, setPayloadDrawer] = useState(false);
    const [headerDrawer, setHeaderDrawer] = useState(false);




    // Get Data for `Edit Mode`;
    useEffect(() => {
        if (!mode === "edit" || !id) return;

        (async () => {
            try {
                const URL = `${import.meta.env.VITE_API_URL}/api/v1/web-hook/get-hook/${id}`;
                const req = await fetch(URL, {
                    headers: {
                        "x-crawler": token
                    }
                })
                const res = await req.json();
                if (req.status !== 200 || res.err) {
                    showToast({ message: res.err, type: 'error' });
                    return;
                }

                setData(res.data)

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
            field_name: '', type: 'string', is_required: 'no', default: '', index: null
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

        return true;
    }

    const saveWebhook = async () => {
        try {
            setLoading(true);
            if (!saveValidation()) return;

            const URL = `${import.meta.env.VITE_API_URL}/api/v1/web-hook/add-hook`;
            const req = await fetch(URL, {
                method: 'POST',
                headers: {
                    "Content-Type": 'application/json'
                },
                body: JSON.stringify({
                    token,
                    propertyId,
                    ...data
                })
            })
            const res = await req.json();
            if (req.status !== 200 || res.err) {
                showToast({ message: res.err, type: 'error' });
                return;
            }

            showToast({ message: res.msg, type: 'success' });
            clearData();
            return;

        } catch (err) {
            console.log(err)
            showToast({ message: "Something went wrong", type: 'error' });
        } finally {
            setLoading(false);
        }
    }

    const updateWebhook = async () => {
        try {
            setLoading(true);
            if (!saveValidation()) return;

            const URL = `${import.meta.env.VITE_API_URL}/api/v1/web-hook/update-hook`;
            const req = await fetch(URL, {
                method: 'PATCH',
                headers: {
                    "Content-Type": 'application/json'
                },
                body: JSON.stringify({
                    token,
                    propertyId,
                    ...data,
                    id
                })
            })
            const res = await req.json();
            if (req.status !== 200 || res.err) {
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

    const testWebhook = async () => {

    }



    return (
        <>
            <div className="min-h-screen bg-background flex text-on-background relative">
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
                                        </label>
                                        <input
                                            type="text" id='webhook-description'
                                            placeholder='Describe your webhook'
                                            className='w-full mt-1 border border-gray-200 rounded p-2 text-xs outline-none text-gray-600 font-semibold'
                                            value={data.description}
                                            onChange={(e) => setData({ ...data, description: e.target.value })}
                                        />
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
                                                onClick={() => setData({ ...data, payload_format: 'form_data' })}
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

                            {/* Table Close here */}
                            <div className='w-full overflow-x-auto text-xs mt-6'>
                                <table className='webhook__payload__table'>
                                    <thead className='bg-gray-100'>
                                        <tr>
                                            <td className='font-semibold'>Field Name</td>
                                            <td className='font-semibold'>Type</td>
                                            <td className='font-semibold'>Required</td>
                                            <td className='font-semibold'>Default Value</td>
                                            <td className='font-semibold' align='center'>Action</td>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {
                                            data.payload?.map((p, index) => {
                                                return (
                                                    <tr key={p.field_name + index}>
                                                        <td>{p.field_name}</td>
                                                        <td>
                                                            <span className={`badge  ${p.type === 'string' ? 'badge-blue' : 'badge-yellow'}`}>
                                                                {p.type}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <span className={`badge  ${p.is_required === 'yes' ? 'badge-green' : 'badge-red'}`}>
                                                                {p.is_required}
                                                            </span>
                                                        </td>
                                                        <td>{p.default || '-'}</td>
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
                            <div>
                                <RiInformation2Fill className='inline mr-1 text-gray-400' size={13} />
                                <p className='text-[11px] mt-2 text-gray-500 inline'>At least one field is rquired</p>
                            </div>

                            {/* Code Preview*/}
                            <div className='w-full mt-4 bg-gray-50 rounded-md p-3 border border-gray-100'>
                                <div className='w-full flex items-center justify-between'>
                                    <p className='font-bold'>Payload Preview</p>

                                    <button
                                        className='bg-blue-50 hover:bg-blue-100 border border-blue-400 text-blue-600 text-xs px-2 py-1 rounded cursor-pointer'
                                        onClick={reloadPayloadPreview}
                                    >
                                        <AiOutlineReload className='inline' size={14} /> Refrash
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
                        <section className='section__card flex items-center justify-between'>
                            <button
                                className='text-xs px-3 py-2 rounded bg-teal-400 hover:bg-teal-300 text-white cursor-pointer'
                                onClick={() => navigate(-1)}
                            >
                                <IoArrowBackOutline className='inline mr-1' size={16} />
                                Back
                            </button>
                            <div className='flex items-center gap-4'>
                                <button
                                    className='text-xs px-3 py-2 rounded bg-blue-500 hover:bg-blue-400 text-white cursor-pointer'
                                >
                                    <AiOutlineReload className='inline mr-1' size={16} />
                                    Test Webhook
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
                            <label htmlFor="field-name" className="text-sm font-medium">
                                Field Name
                            </label>
                            <input
                                id="field-name"
                                type="text"
                                placeholder="e.g. Batch Number"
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
                                Default Value
                            </label>
                            <input
                                id="default-value"
                                type="text"
                                placeholder="Optional"
                                value={payloadData.default}
                                onChange={(e) => setPayloadData({ ...payloadData, default: e.target.value })}
                                className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            />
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
                                <option value="string">String</option>
                                <option value="number">Number</option>
                            </select>
                        </div>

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
        </>
    )
}

export default AddWebhook;
