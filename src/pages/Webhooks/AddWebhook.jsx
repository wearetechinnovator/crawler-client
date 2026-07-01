import Navbar from '@/components/Navbar'
import Sidebar from '@/components/Sidebar'
import { Switch } from '@/components/ui/switch';
import React from 'react'
import { FaLink } from 'react-icons/fa6';
import { RiInformation2Fill } from "react-icons/ri";
import { LuFileJson } from "react-icons/lu";
import { FaWpforms } from "react-icons/fa6";
import { LuShieldEllipsis } from "react-icons/lu";
import { LuEye } from "react-icons/lu";
import { MdDataObject } from "react-icons/md";





const AddWebhook = () => {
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

                        <section className='w-full mt-4 bg-white border border-gray-100 rounded-lg shadow p-4 '>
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

                        <section className='w-full mt-4 bg-white border border-gray-100 rounded-lg shadow p-4 '>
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

                        <section className='w-full mt-4 bg-white border border-gray-100 rounded-lg shadow p-4 '>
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

                            <div className='w-full overflow-x-auto text-xs mt-6'>
                                <table className='w-full'>
                                    <thead className='bg-gray-100'>
                                        <tr>
                                            <th className='py-2'>Field Name</th>
                                            <th className='py-2'>Type</th>
                                            <th className='py-2'>Required</th>
                                            <th className='py-2'>Default Value</th>
                                            <th className='py-2'>Action</th>
                                        </tr>
                                    </thead>
                                </table>
                            </div>
                        </section>
                    </main>
                </div>
            </div>
        </>
    )
}

export default AddWebhook