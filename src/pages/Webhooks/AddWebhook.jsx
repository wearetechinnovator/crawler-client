import Navbar from '@/components/Navbar'
import Sidebar from '@/components/Sidebar'
import { Switch } from '@/components/ui/switch';
import React, { useState } from 'react';
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { coldarkDark } from "react-syntax-highlighter/dist/esm/styles/prism";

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





const payload = {
    customer_name: "john Doe",
    email: "john@example.com",
    phone: "+91 9876543210",
    company: "Acme Pvt Ltd",
    lead_source: "Website",
    amount: 2500
};

const AddWebhook = () => {
    const payloadSchema = {
        field_name: '', type: '', is_required: '', default: ''
    }
    const headerSchema = {
        header_name: '', header_value: ''
    }
    const [data, setData] = useState({
        webhook_name: '', description: '', status: false,
        webhook_url: '', http_method: '', payload_format: '',
        authentication_type: '', secret_token: '', signature_header_name: '',
        payload: [payloadSchema], header: [headerSchema]
    })


    function generateToken(length = 32) {
        const chars =
            'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

        let token = '';

        for (let i = 0; i < length; i++) {
            token += chars.charAt(Math.floor(Math.random() * chars.length));
        }

        return token;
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
                                        <input type="text" id='webhook-name' placeholder='My Webhook' className='w-full mt-1 border border-gray-200 rounded p-2 text-xs outline-none text-gray-600 font-semibold'
                                        />
                                    </div>
                                    <div className='mt-2'>
                                        <label htmlFor="webhook-name" className='text-xs font-semibold'>
                                            Status
                                        </label>

                                        <div className='flex items-center gap-2 mt-1'>
                                            <Switch
                                                checked={true}
                                                onCheckedChange={(v) => {
                                                    console.log(v)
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
                                            Description
                                        </label>
                                        <span className='text-xs text-gray-500 ml-2'>(Optional)</span>
                                        <input
                                            type="text" id='webhook-description'
                                            placeholder='Describe your webhook'
                                            className='w-full mt-1 border border-gray-200 rounded p-2 text-xs outline-none text-gray-600 font-semibold'
                                        />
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
                                        <input type="text" id='webhook-name' placeholder='https://example.com/webhook' className='w-full mt-1 border border-gray-200 rounded p-2 text-xs outline-none text-gray-600 font-semibold'
                                        />
                                    </div>
                                    <div className='mt-3'>
                                        <label htmlFor="webhook-name" className='text-xs font-semibold'>
                                            Payload Format
                                        </label>
                                        <div className='w-full flex mt-1 gap-2'>
                                            <div className='px-3 py-3 text-xs font-semibold border border-gray-200 rounded hover:bg-gray-100 w-full flex items-center gap-2'>
                                                <LuFileJson size={20} />
                                                <div>
                                                    JSON
                                                    <p className='text-[10px] text-gray-500'>application/json</p>
                                                </div>
                                            </div>
                                            <div className='px-3 py-3 text-xs font-semibold border border-gray-200 rounded hover:bg-gray-100 w-full flex items-center gap-2'>
                                                <FaWpforms size={20} />
                                                <div>
                                                    Form Data
                                                    <p className='text-[10px] text-gray-500'>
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
                                            value={'POST'}
                                        >
                                            <option value="POST">POST</option>
                                            <option value="PUT">PUT</option>
                                            <option value="PATCH">PATCH</option>
                                            <option value="DELETE">DELETE</option>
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

                                    <div className='mt-3 flex items-start gap-2'>
                                        <input type="radio" name="authType" />
                                        <div>
                                            <p className='text-xs font-semibold'>Signature (Recommended)</p>
                                            <p className='text-[10px] text-gray-500'>
                                                Secure your webhook with a signature.
                                            </p>
                                        </div>
                                    </div>
                                    <div className='mt-3 flex items-start gap-2'>
                                        <input type="radio" name="authType" />
                                        <div>
                                            <p className='text-xs font-semibold'>Bearer Token</p>
                                            <p className='text-[10px] text-gray-500'>
                                                Send a secret token in the Authorization header of the request.
                                            </p>
                                        </div>
                                    </div>
                                    <div className='mt-3 flex items-start gap-2'>
                                        <input type="radio" name="authType" />
                                        <div>
                                            <p className='text-xs font-semibold'>No Authentication</p>
                                            <p className='text-[10px] text-gray-500'>
                                                Do not authenticate the webhook.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className='w-full'>
                                    <div>
                                        <p className='text-xs font-semibold'>Secret token *</p>
                                        <div className='flex items-center gap-2 mt-1 relative'>
                                            <input type="text"
                                                placeholder='Enter your secret token'
                                                className='w-full mt-1 border border-gray-200 rounded p-2 text-xs outline-none text-gray-600 font-semibold'
                                            />
                                            <LuEye className='absolute right-24 top-3.5 cursor-pointer' />
                                            <button
                                                className='mt-2 bg-yellow-50 border border-yellow-200 rounded-md text-yellow-600 px-3 py-2 text-xs font-semibold cursor-pointer'
                                            >
                                                Generate
                                            </button>
                                        </div>
                                    </div>

                                    <div className='mt-5'>
                                        <p className='text-xs font-semibold'>Signature Header Name *</p>
                                        <input type="text"
                                            placeholder='Enter your signature header name'
                                            className='w-full mt-1 border border-gray-200 rounded p-2 text-xs outline-none text-gray-600 font-semibold'
                                        />
                                        <p className='text-[10px] text-gray-500 mt-1'>
                                            The header name we will use to send the signature in the webhook request.
                                        </p>
                                    </div>
                                </div>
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
                                        <tr>
                                            <td>customer_name</td>
                                            <td><span className='badge badge-blue'>String</span></td>
                                            <td><span className='badge badge-green'>Yes</span></td>
                                            <td>-</td>
                                            <td align='center'>
                                                <div className='flex items-center justify-center gap-4'>
                                                    <div className='cursor-pointer'>
                                                        <MdEdit
                                                            className='text-teal-600'
                                                            size={15}
                                                        />
                                                    </div>
                                                    <div className='cursor-pointer'>
                                                        <FaRegTrashCan
                                                            className='text-red-400'
                                                            size={15}
                                                        />
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td className='py-2 px-3'>phone</td>
                                            <td><span className='badge badge-yellow'>Number</span></td>
                                            <td><span className='badge badge-green'>Yes</span></td>
                                            <td>-</td>
                                            <td align='center'>
                                                <div className='flex items-center justify-center gap-4'>
                                                    <div className='cursor-pointer'>
                                                        <MdEdit
                                                            className='text-teal-600'
                                                            size={15}
                                                        />
                                                    </div>
                                                    <div className='cursor-pointer'>
                                                        <FaRegTrashCan
                                                            className='text-red-400'
                                                            size={15}
                                                        />
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td className='py-2 px-3'>email</td>
                                            <td><span className='badge badge-blue'>String</span></td>
                                            <td><span className='badge badge-red'>No</span></td>
                                            <td>-</td>
                                            <td align='center'>
                                                <div className='flex items-center justify-center gap-4'>
                                                    <div className='cursor-pointer'>
                                                        <MdEdit
                                                            className='text-teal-600'
                                                            size={15}
                                                        />
                                                    </div>
                                                    <div className='cursor-pointer'>
                                                        <FaRegTrashCan
                                                            className='text-red-400'
                                                            size={15}
                                                        />
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                            <div>
                                <RiInformation2Fill className='inline mr-1 text-gray-400' size={13} />
                                <p className='text-[11px] mt-2 text-gray-500 inline'>At least one field is rquired</p>
                            </div>

                            {/* Code Preview*/}
                            <div className='w-full mt-4 bg-gray-50 rounded-md p-3 border border-gray-200'>
                                <div className='w-full flex items-center justify-between'>
                                    <p className='font-bold'>Payload Preview</p>

                                    <button
                                        className='bg-blue-50 hover:bg-blue-100 border border-blue-400 text-blue-600 text-xs px-2 py-1 rounded cursor-pointer'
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
                                    {JSON.stringify(payload, null, 2)}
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
                                        <tr>
                                            <td className='py-2 px-3'>Authorization</td>
                                            <td>Bearer token_here</td>
                                            <td align='center'>
                                                <div className='flex items-center justify-center gap-4'>
                                                    <div className='cursor-pointer'>
                                                        <MdEdit
                                                            className='text-teal-600'
                                                            size={15}
                                                        />
                                                    </div>
                                                    <div className='cursor-pointer'>
                                                        <FaRegTrashCan
                                                            className='text-red-400'
                                                            size={15}
                                                        />
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </section>

                        {/* Save section */}
                        <section className='section__card flex items-center justify-between'>
                            <button
                                className='text-xs px-3 py-2 rounded bg-red-400 hover:bg-red-300 text-white cursor-pointer'
                            >
                                Cancel
                            </button>
                            <div className='flex items-center gap-4'>
                                <button
                                    className='text-xs px-3 py-2 rounded bg-blue-500 hover:bg-blue-400 text-white cursor-pointer'
                                >
                                    <AiOutlineReload className='inline mr-1' size={16} />
                                    Test Webhook
                                </button>
                                <button
                                    className='text-xs px-3 py-2 rounded bg-green-400 hover:bg-green-300 text-white cursor-pointer'
                                >
                                    <FaRegSave className='inline mr-1' size={16} />
                                    Save Webhook
                                </button>
                            </div>
                        </section>
                    </main>
                </div>
            </div>
        </>
    )
}

export default AddWebhook