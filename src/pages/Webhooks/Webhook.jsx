import React, { useState } from 'react'
import Sidebar from '../../components/Sidebar'
import Navbar from '../../components/Navbar';
import { IoMdAdd } from "react-icons/io";
import { FaLink } from "react-icons/fa6";
import { BsSend } from "react-icons/bs";
import { IoCloseCircleOutline } from "react-icons/io5";
import { FaRegCircleCheck } from "react-icons/fa6";
import { LuSearch } from "react-icons/lu";
import { IoMdMore } from "react-icons/io";
import { MdEdit } from "react-icons/md";
import { FaRegTrashCan } from "react-icons/fa6";
import { IoCalendarClearOutline } from "react-icons/io5";
import {
    Popover,
    PopoverContent,
    PopoverDescription,
    PopoverHeader,
    PopoverTitle,
    PopoverTrigger,
} from "@/components/ui/popover"
import { Calendar } from '@/components/ui/calendar';
import { useNavigate } from 'react-router-dom';




const Webhook = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [date, setDate] = useState(new Date())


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
                                            Webhooks
                                        </h1>
                                        <div className=' w-6.5 h-6.5 bg-blue-50 p-1 flex items-center justify-center rounded'>
                                            <FaLink className='text-blue-500' size={20} />
                                        </div>
                                    </div>
                                    <p className='text-xs text-gray-500 mt-2'>
                                        Manage and monitor webhook to endpoints to connect extranal service
                                        and automate workflows.
                                    </p>
                                </div>
                                <button
                                    onClick={()=> navigate('/webhooks-add')}
                                    className='bg-blue-600 hover:bg-blue-500 rounded text-white px-3 py-1.5 text-xs font-bold cursor-pointer flex items-center gap-1.5'>
                                    <IoMdAdd className='inline mb-1' size={20} />
                                    Create Webhook
                                </button>
                            </div>
                        </section>

                        <section className='w-full py-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
                            <div className='webhook__info__card bg-blue-50 border border-blue-100'>
                                <div className=' w-12 h-12 bg-blue-100 p-1 flex items-center justify-center rounded-lg'>
                                    <FaLink className='text-blue-600' size={20} />
                                </div>
                                <div className='flex flex-col gap-1'>
                                    <p className='text-xs text-gray-600'>Total Webhooks</p>
                                    <p className='font-bold'>12</p>
                                    <p className='text-xs text-gray-600'>Active End Points</p>
                                </div>
                            </div>

                            <div className='webhook__info__card bg-green-50 border border-green-100'>
                                <div className=' w-12 h-12 bg-green-100 p-1 flex items-center justify-center rounded-lg'>
                                    <BsSend className='text-green-600' size={20} />
                                </div>
                                <div className='flex flex-col gap-1'>
                                    <p className='text-xs text-gray-600'>Total Deliveries</p>
                                    <p className='font-bold'>12</p>
                                    <p className='text-xs text-gray-600'>Accross all webhooks</p>
                                </div>
                            </div>

                            <div className='webhook__info__card bg-amber-50 border border-amber-100'>
                                <div className=' w-12 h-12 bg-amber-100 p-1 flex items-center justify-center rounded-lg'>
                                    <FaRegCircleCheck className='text-amber-600' size={20} />
                                </div>
                                <div className='flex flex-col gap-1'>
                                    <p className='text-xs text-gray-600'>Successful Deliveries</p>
                                    <p className='font-bold'>23,629</p>
                                    <p className='text-xs text-gray-600'>99.9% success rate</p>
                                </div>
                            </div>

                            <div className='webhook__info__card bg-red-50 border border-red-100'>
                                <div className=' w-12 h-12 bg-red-100 p-1 flex items-center justify-center rounded-lg'>
                                    <IoCloseCircleOutline className='text-red-600' size={25} />
                                </div>
                                <div className='flex flex-col gap-1'>
                                    <p className='text-xs text-gray-600'>Failed Deliveries</p>
                                    <p className='font-bold'>12</p>
                                    <p className='text-xs text-gray-600'>0.1% failure rate</p>
                                </div>
                            </div>
                        </section>

                        <section className='w-full flex flex-col gap-4 md:flex-row'>
                            <div className='w-full md:w-[40%] rounded-lg border border-gray-100 bg-white shadow-md p-4'>
                                <div className='w-full'>
                                    <h1 className='text-sm font-semibold'>All Webhooks</h1>
                                    <div className='relative'>
                                        <LuSearch className='absolute left-1.5 top-4 text-gray-400' />
                                        <input type="text" placeholder="Search webhooks..." className='webhook__search_input' />
                                    </div>
                                </div>

                                {/* Webhook list */}
                                <div className='mt-4 flex flex-col gap-2 overflow-y-auto max-h-87'>
                                    {
                                        Array.from({ length: 10 }).map((_, index) => (
                                            <div key={index} className='webhook__list_item'>
                                                <div className='flex items-center justify-between w-full'>
                                                    <div className='flex items-center gap-2'>
                                                        <div className=' w-8 h-8 bg-blue-100 p-1 flex items-center justify-center rounded'>
                                                            <FaLink className='text-blue-600' size={20} />
                                                        </div>
                                                        <div className='flex flex-col gap-1'>
                                                            <p className='text-sm font-semibold text-on-surface'>Webhook {index + 1}</p>
                                                            <p className='text-xs text-gray-500'>https://example.com/webhook/{index + 1}</p>
                                                        </div>
                                                    </div>
                                                    <div className='ml-4 flex items-center gap-2'>
                                                        <span className='badge badge-green'>Active</span>
                                                        <Popover>
                                                            <PopoverTrigger asChild>
                                                                <button
                                                                    className="cursor-pointer h-8 w-8 rounded-md flex items-center justify-center hover:bg-muted transition"
                                                                >
                                                                    <IoMdMore className="h-4 w-4" />
                                                                </button>
                                                            </PopoverTrigger>

                                                            <PopoverContent className="w-48 p-1">
                                                                <div className="">
                                                                    <button className="w-full text-xs cursor-pointer text-left px-1 py-2 rounded-md hover:bg-muted">
                                                                        <MdEdit className='inline text-blue-500 bg-blue-100 w-5 h-5 p-1 rounded-full mr-1' /> Edit
                                                                    </button>
                                                                    <button className="w-full text-xs cursor-pointer text-left px-1 py-2 rounded-md text-red-500 hover:bg-red-50">
                                                                        <FaRegTrashCan className='inline text-red-500 bg-red-100 w-5 h-5 p-1 rounded-full mr-1' /> Delete
                                                                    </button>
                                                                </div>
                                                            </PopoverContent>
                                                        </Popover>
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    }
                                </div>
                            </div>

                            {/* Recent Deliveries */}
                            <div className='w-full md:w-[60%] rounded-lg border border-gray-100 bg-white shadow-md p-4'>
                                <div className='w-full flex item-center justify-between'>
                                    <h1 className='text-sm font-semibold'>Recent Deliveries</h1>
                                    <div className='flex items-center gap-2'>
                                        <button
                                            onClick={null}
                                            className='bg-blue-50 hover:bg-blue-100 border border-blue-100 rounded text-blue-600 px-3 py-1.5 text-xs font-bold cursor-pointer flex items-center gap-1.5'
                                        >
                                            View All Logs
                                        </button>
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <button
                                                    onClick={null}
                                                    className='bg-gray-50 hover:bg-gray-100 border border-gray-100 rounded text-gray-600 px-1.5 py-1 text-xs font-bold cursor-pointer flex items-center gap-1.5'
                                                >
                                                    <IoCalendarClearOutline className='text-gray-500' size={20} />
                                                </button>
                                            </PopoverTrigger>

                                            <PopoverContent
                                                side="right"
                                                sideOffset={10}
                                                collisionPadding={16}
                                                className="w-48 p-2">
                                                <div className='bg-white'>
                                                    <Calendar
                                                        mode="single"
                                                        selected={date}
                                                        onSelect={setDate}
                                                        className="rounded-lg border"
                                                    />
                                                </div>
                                            </PopoverContent>
                                        </Popover>
                                    </div>
                                </div>

                                <div className='mt-4 flex flex-col gap-2 overflow-y-auto max-h-87'>
                                    <table className='w-full text-sm text-left text-gray-500 border border-gray-100 overflow-hidden rounded-t-md'>
                                        <thead className='bg-gray-50 border-b border-gray-100'>
                                            <tr>
                                                <th className='text-left text-xs font-semibold px-3 py-3 text-black'>Title</th>
                                                <th className='text-left text-xs font-semibold px-3 py-3 text-black'>Status</th>
                                                <th className='text-left text-xs font-semibold px-3 py-3 text-black'>Response</th>
                                                <th className='text-left text-xs font-semibold px-3 py-3 text-black'>Timestamp</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {
                                                Array.from({ length: 10 }).map((_, index) => (
                                                    <tr key={index} className='border-b border-gray-100'>
                                                        <td className='px-3 py-2'>Webhook {index + 1}</td>
                                                        <td className='px-3 py-2'>
                                                            <span className={`badge ${index % 2 === 0 ? 'badge-green' : 'badge-red'}`}>
                                                                {index % 2 === 0 ? 'Success' : 'Failed'}
                                                            </span>
                                                        </td>
                                                        <td className='px-3 py-2'>200 OK</td>
                                                        <td className='px-3 py-2'>2024-06-01 12:34:56</td>
                                                    </tr>
                                                ))
                                            }
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </section>
                    </main>
                </div>

            </div>
        </>
    )
}

export default Webhook;