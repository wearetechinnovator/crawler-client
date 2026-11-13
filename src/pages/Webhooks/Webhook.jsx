import React, { useEffect, useState } from 'react'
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
    PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from '@/components/ui/calendar';
import { useNavigate } from 'react-router-dom';
import useToast from '@/hooks/useToast';
import Cookies from 'js-cookie';
import Toast from '@/components/Toast';
import ConfirmDialog from '@/components/ConfirmDialog';
import { motion } from "motion/react"
import { delHook, getAllHook, getLogs, getReport } from '@/api/webhook';
import { TbWebhookOff } from 'react-icons/tb';




const Webhook = () => {
    const token = Cookies.get("crawlid");
    const { toast, showToast, hideToast } = useToast();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [date, setDate] = useState(new Date())
    const [webhooks, setWebhooks] = useState([]); //All Webhook set here
    const [filterWebHook, setFilterWebHook] = useState([]); // after filter data store
    const propertyId = localStorage.getItem('current-prop');
    const [confirmDialog, setConfirmDialog] = useState(false);
    const [hookId, setHookId] = useState(null) // Store Webhook id;
    const [logs, setLogs] = useState([]);
    const [infoCard, setInfoCard] = useState({ // All Report Store
        totalDelivery: 0,
        successDelivery: 0,
        failDelivery: 0,
        activeHooks: 0,
        successPercentage: 0,
        failPercentage: 0
    });
    const [webhookSearchInput, setWebhookSearchInput] = useState('');



    // Get Data;
    useEffect(() => {
        (async () => {
            try {
                const { res, status } = await getAllHook(propertyId);
                if (status !== 200 || res.err) {
                    showToast({ message: res.err, type: 'error' });
                    return;
                }

                setWebhooks(res.data)
                setFilterWebHook(res.data);
            } catch (err) {
                return toast({ message: "Something went wrong, webhooks not fetch", status: 'error' })
            }
        })()
    }, [])

    // Get Logs
    useEffect(() => {
        (async () => {
            try {
                const { res, status } = await getLogs(propertyId);
                if (status !== 200 || res.err) {
                    showToast({ message: res.err, type: 'error' });
                    return;
                }

                setLogs(res.data);

                const { success, fail } = res.data.reduce((acc, i) => {
                    if (i.status === true) {
                        acc['success'] = acc['success'] + 1;
                    } else {
                        acc['fail'] = acc['fail'] + 1;
                    }

                    return acc;
                }, { success: 0, fail: 0 });

                setInfoCard({
                    totalDelivery: res.data.length,
                    successDelivery: success,
                    failDelivery: fail
                })

            } catch (err) {
                return toast({ message: "Something went wrong, Logs not fetch", status: 'error' })
            }
        })()
    }, [])


    // Get Reports
    useEffect(() => {
        (async () => {
            try {
                const { res, status } = await getReport(propertyId);
                if (status !== 200 || res.err) {
                    showToast({ message: res.err, type: 'error' });
                    return;
                }

                setInfoCard(res)
            } catch (err) {
                return toast({ message: "Something went wrong, Logs not fetch", status: 'error' })
            }
        })()
    }, [])


    // Delete Hook
    const deleteHook = async () => {
        try {
            const { res, status } = await delHook(hookId);
            if (status !== 200 || res.err) {
                showToast({ message: res.err, type: 'error' });
                return;
            }

            showToast({ message: res.msg, type: 'success' });

            setWebhooks(pv => {
                return pv.filter(w => w._id !== hookId)
            })
            
            setFilterWebHook(pv => {
                return pv.filter(w => w._id !== hookId)
            })

        } catch (err) {
            return toast({ message: "Something went wrong, webhooks not fetch", status: 'error' })
        } finally {
            setHookId(null);
        }
    }


    const searchWebHook = (e) => {
        const text = e.target.value;
        if (text === "") {
            setFilterWebHook([...webhooks]);
            return;
        }

        setFilterWebHook(pv => {
            return pv.filter(w => w.webhook_name.toLowerCase().search(text) >= 0)
        })
    }






    return (
        <>
            <ConfirmDialog
                status={confirmDialog}
                onClose={(v) => {
                    setConfirmDialog(false)
                }}
                onAction={(v) => {
                    if (v) {
                        deleteHook();
                    }
                    setConfirmDialog(false)
                }}
            />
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
                                    onClick={() => navigate('/webhook-add')}
                                    className='bg-blue-600 hover:bg-blue-500 rounded text-white px-3 py-1.5 text-xs font-bold cursor-pointer flex items-center gap-1.5'>
                                    <IoMdAdd className='inline' size={20} />
                                    Create Webhook
                                </button>
                            </div>
                        </section>

                        {/* ==================[Reports]=================== */}
                        {/* ============================================== */}
                        <section className='w-full pb-3 mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
                            <motion.div
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{
                                    duration: 0.3,
                                    delay: 0,
                                    ease: "easeOut",
                                }}
                                className='webhook__info__card bg-blue-50 border border-blue-100'>
                                <div className=' w-12 h-12 bg-blue-100 p-1 flex items-center justify-center rounded-lg'>
                                    <FaLink className='text-blue-600' size={20} />
                                </div>
                                <div className='flex flex-col gap-1'>
                                    <p className='text-xs text-gray-600'>Total Webhooks</p>
                                    <p className='font-bold'>
                                        {infoCard.activeHooks}
                                    </p>
                                    <p className='text-xs text-gray-600'>Active End Points</p>
                                </div>
                            </motion.div>

                            <motion.div
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{
                                    duration: 0.3,
                                    delay: 0.15,
                                    ease: "easeOut",
                                }}
                                className='webhook__info__card bg-green-50 border border-green-100'>
                                <div className=' w-12 h-12 bg-green-100 p-1 flex items-center justify-center rounded-lg'>
                                    <BsSend className='text-green-600' size={20} />
                                </div>
                                <div className='flex flex-col gap-1'>
                                    <p className='text-xs text-gray-600'>Total Deliveries</p>
                                    <p className='font-bold'>{infoCard.totalDelivery}</p>
                                    <p className='text-xs text-gray-600'>Accross all webhooks</p>
                                </div>
                            </motion.div>

                            <motion.div
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{
                                    duration: 0.3,
                                    delay: 0.3,
                                    ease: "easeOut",
                                }}
                                className='webhook__info__card bg-amber-50 border border-amber-100'>
                                <div className=' w-12 h-12 bg-amber-100 p-1 flex items-center justify-center rounded-lg'>
                                    <FaRegCircleCheck className='text-amber-600' size={20} />
                                </div>
                                <div className='flex flex-col gap-1'>
                                    <p className='text-xs text-gray-600'>Successful Deliveries</p>
                                    <p className='font-bold'>{infoCard.successDelivery}</p>
                                    <p className='text-xs text-gray-600'>
                                        {infoCard.successPercentage}% success rate
                                    </p>
                                </div>
                            </motion.div>

                            <motion.div
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{
                                    duration: 0.3,
                                    delay: 0.45,
                                    ease: "easeOut",
                                }}
                                className='webhook__info__card bg-red-50 border border-red-100'>
                                <div className=' w-12 h-12 bg-red-100 p-1 flex items-center justify-center rounded-lg'>
                                    <IoCloseCircleOutline className='text-red-600' size={25} />
                                </div>
                                <div className='flex flex-col gap-1'>
                                    <p className='text-xs text-gray-600'>Failed Deliveries</p>
                                    <p className='font-bold'>{infoCard.failDelivery}</p>
                                    <p className='text-xs text-gray-600'>
                                        {infoCard.failPercentage}% failure rate
                                    </p>
                                </div>
                            </motion.div>
                        </section>

                        {/* ===============[Webhook List & Recent delivery]========== */}
                        {/* ========================================================= */}
                        <section className='w-full flex flex-col gap-4 md:flex-row'>
                            <motion.div
                                initial={{ x: -30, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                transition={{
                                    duration: 0.4,
                                    ease: "easeOut",
                                }}
                                className='w-full md:w-[40%] rounded-lg border border-gray-100 bg-white shadow-md p-4'>
                                <div className='w-full'>
                                    <h1 className='text-sm font-semibold'>All Webhooks</h1>

                                    {
                                        (filterWebHook.length > 0 || webhookSearchInput) && (
                                            <div className='relative'>
                                                <LuSearch className='absolute left-1.5 top-4 text-gray-400' />
                                                <input
                                                    type="text" placeholder="Search webhooks..."
                                                    className='webhook__search_input'
                                                    value={webhookSearchInput}
                                                    onChange={(e) => {
                                                        searchWebHook(e);
                                                        setWebhookSearchInput(e.target.value);
                                                    }}

                                                />
                                            </div>
                                        )
                                    }
                                </div>

                                {/* Webhook list */}
                                <div className='mt-4 flex flex-col gap-2 overflow-y-auto max-h-87'>
                                    {
                                        filterWebHook?.map((w, _) => (
                                            <div key={w._id} className='webhook__list_item'>
                                                <div className='flex items-center justify-between w-full'>
                                                    <div className='flex items-center gap-2'>
                                                        <div className=' w-8 h-8 bg-blue-100 p-1 flex items-center justify-center rounded'>
                                                            <FaLink className='text-blue-600' size={20} />
                                                        </div>
                                                        <div className='flex flex-col gap-1'>
                                                            <p className='text-sm font-semibold text-on-surface'>{w.webhook_name}</p>
                                                            <p className='text-xs text-gray-500 max-w-50 truncate text-ellipsis'>
                                                                {w.webhook_url}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className='ml-4 flex items-center gap-2'>
                                                        {
                                                            w.status === "true" ? (
                                                                <span className='badge badge-green'>Active</span>
                                                            ) : (
                                                                <span className='badge badge-red'>Inactive</span>
                                                            )
                                                        }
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
                                                                    <button
                                                                        onClick={() => {
                                                                            navigate(`/webhook-edit/${w._id}`)
                                                                        }}
                                                                        className="w-full text-xs cursor-pointer text-left px-1 py-2 rounded-md hover:bg-muted">
                                                                        <MdEdit className='inline text-blue-500 bg-blue-100 w-5 h-5 p-1 rounded-full mr-1' /> Edit
                                                                    </button>
                                                                    <button
                                                                        onClick={() => {
                                                                            setHookId(w._id);
                                                                            setConfirmDialog(true);
                                                                        }}
                                                                        className="w-full text-xs cursor-pointer text-left px-1 py-2 rounded-md text-red-500 hover:bg-red-50">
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

                                {
                                    filterWebHook.length === 0 && (
                                        <div className='w-full h-25 flex flex-col items-center justify-center gap-2 text-gray-400'>
                                            <TbWebhookOff size={35} />
                                            <p className='text-xs'>No webhook yet</p>
                                        </div>
                                    )
                                }
                            </motion.div>

                            {/* Recent Deliveries */}
                            <motion.div
                                initial={{ x: 30, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                transition={{
                                    duration: 0.4,
                                    ease: "easeOut",
                                }}
                                className='w-full md:w-[60%] rounded-lg border border-gray-100 bg-white shadow-md p-4'>
                                <div className='w-full flex item-center justify-between'>
                                    <h1 className='text-sm font-semibold'>Recent Deliveries</h1>
                                    <div className='flex items-center gap-2'>
                                        {/* <button
                                            onClick={null}
                                            className='bg-blue-50 hover:bg-blue-100 border border-blue-100 rounded text-blue-600 px-3 py-1.5 text-xs font-bold cursor-pointer flex items-center gap-1.5'
                                        >
                                            View All Logs
                                        </button> */}
                                        {/* <Popover >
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
                                                        onSelect={(v)=>{
                                                            setDate(v);
                                                            const date = new Date(v);
                                                            console.log(date.toISOString().split('T')[0]);
                                                        }}
                                                        className="rounded-lg border"
                                                    />
                                                    <div className='flex items-center justify-end gap-2 mt-2 text-xs text-white'>
                                                        <button className='px-2 py-1.5 rounded bg-green-400 cursor-pointer'>OK</button>
                                                        <button className='px-2 py-1.5 rounded bg-blue-400 cursor-pointer'>Close</button>
                                                    </div>
                                                </div>
                                            </PopoverContent>
                                        </Popover> */}
                                    </div>
                                </div>

                                <div className='mt-4 flex flex-col gap-2 overflow-y-auto max-h-87'>
                                    <table className='w-full text-sm text-left text-gray-500 border border-gray-100 overflow-hidden rounded-t-md'>
                                        <thead className='bg-gray-50 border-b border-gray-100'>
                                            <tr>
                                                <th className='text-left text-xs font-semibold px-3 py-3 text-black'>Title</th>
                                                <th className='text-left text-xs font-semibold px-3 py-3 text-black'>Status</th>
                                                <th className='text-left text-xs font-semibold px-3 py-3 text-black'>Status Code</th>
                                                <th className='text-left text-xs font-semibold px-3 py-3 text-black'>Timestamp</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {
                                                logs.map((l, index) => {
                                                    return (
                                                        <tr key={l._id} className='border-b border-gray-100'>
                                                            <td className='px-3 py-2'>{l.webhook_id.webhook_name}</td>
                                                            <td className='px-3 py-2'>
                                                                <span className={`badge ${l.status === true ? 'badge-green' : 'badge-red'}`}>
                                                                    {l.status === true ? 'Success' : 'Failed'}
                                                                </span>
                                                            </td>
                                                            <td className='px-3 py-2'>{l.status_code}</td>
                                                            <td className='px-3 py-2 text-xs'>{l.createdAt}</td>
                                                        </tr>
                                                    )
                                                })
                                            }
                                        </tbody>
                                    </table>
                                </div>
                            </motion.div>
                        </section>
                    </main>
                </div>
            </div>
            <Toast
                message={toast.message}
                type={toast.type}
                isVisible={toast.isVisible}
                onClose={hideToast}
            />
        </>
    )
}

export default Webhook;