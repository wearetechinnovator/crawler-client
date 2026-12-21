import { useEffect, useState } from 'react';
import NoData from '@/assets/img/no_data.svg';
import AddAgentDialog from '@/components/AddAgentDialog';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import Toast from '@/components/Toast';
import useToast from '@/hooks/useToast';
import { motion } from "motion/react";
import { IoMdAdd } from 'react-icons/io';
import { MdOutlineSupportAgent } from 'react-icons/md';
import Cookies from 'js-cookie';
import { FaRegTrashAlt } from 'react-icons/fa';
import { HiOutlinePencilAlt } from "react-icons/hi";
import ConfirmDialog from '@/components/ConfirmDialog';


const Agent = () => {
    const token = Cookies.get('crawlid');
    const [addAgentDialog, setAgentDialog] = useState(false);
    const propertyId = localStorage.getItem('current-prop');
    const { toast, showToast, hideToast } = useToast();
    const [data, setData] = useState(null);
    const isEmpty = data?.length === 0;
    const hasAgents = data?.length > 0;
    const [confirmDialog, setConfirmDialog] = useState(false);
    const [selectedId, setSelectedId] = useState(null);
    const [editedData, setEditedData] = useState(null);


    // Get agent list
    useEffect(() => {
        (async () => {
            try {
                const url = `${import.meta.env.VITE_API_URL}/api/v1/agent?propertyId=${propertyId}`;
                const req = await fetch(url, {
                    headers: {
                        "x-crawler": token
                    }
                })
                const res = await req.json()
                if (req.status !== 200) {
                    return showToast({
                        message: res.err,
                        type: 'error'
                    });
                }
                setData(res.data);
            } catch {
                showToast("Agents not fetched, something went wrong!", 'error')
            }
        })()
    }, [propertyId, token, showToast])

    const handleDeleteAgent = async () => {
        try {
            const url = `${import.meta.env.VITE_API_URL}/api/v1/agent/${selectedId}`;
            const req = await fetch(url, {
                method: 'DELETE',
                headers: {
                    "Content-Type": 'application/json'
                },
                body: JSON.stringify({ token })
            });
            const res = await req.json();
            if (req.status !== 200) {
                return showToast({ message: res.err, type: 'error' });
            }

            setData(pv => pv.filter(pf => pf._id !== selectedId));
            return showToast({ message: res.msg, type: 'success' });

        } catch {
            return showToast({ message: "Something went wrong", type: 'error' });
        }
    }


    return (
        <div className="h-screen w-full bg-background text-on-background flex fixed">
            <AddAgentDialog
                open={addAgentDialog}
                data={editedData}
                setOpen={() => {
                    setAgentDialog(false);
                    setEditedData(null)
                }}
                getData={(d, isUpdate) => {
                    if (!isUpdate) setData(prev => [d, ...(prev ?? [])]);
                    else {
                        setData(pv => (pv.map(p => (p._id === d._id ? { ...d } : { ...p }))))
                    }
                }}
            />

            <ConfirmDialog
                status={confirmDialog}
                onClose={() => {
                    setConfirmDialog(false)
                }}
                onAction={(v) => {
                    if (v) {
                        handleDeleteAgent()
                    }

                    setConfirmDialog(false);
                    setSelectedId(null);
                }}
            />
            <Sidebar activeTab={'agent'} />
            <div className="content__body">
                <Navbar />
                <main>
                    <section className='w-full'>
                        <div className="flex justify-between items-center w-full">
                            <div>
                                <div className='flex items-center gap-2'>
                                    <h1 className="text-xl font-bold text-on-surface tracking-tight font-sans">
                                        Agents
                                    </h1>
                                    <div className=' w-6.5 h-6.5 bg-blue-50 p-1 flex items-center justify-center rounded'>
                                        <MdOutlineSupportAgent className='text-blue-500' size={20} />
                                    </div>
                                </div>
                                <p className='text-xs text-gray-500 mt-2'>
                                    View all agent details and add new agent.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setAgentDialog(true)}
                                className='bg-blue-600 hover:bg-blue-500 rounded text-white px-3 py-1.5 text-xs font-bold cursor-pointer flex items-center gap-1.5 w-30 shrink-0'>
                                <IoMdAdd className='inline' size={20} />
                                Add Agent
                            </button>
                        </div>
                    </section>

                    {isEmpty && (
                        <section className='section__card'>
                            <img src={NoData} alt="No agents yet" className='h-80 mx-auto' />
                        </section>
                    )}

                    {hasAgents && (
                        <motion.section
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{
                                duration: 0.4,
                                ease: "easeOut",
                            }}
                            className='w-full flex flex-col md:flex-row items-stretch gap-3 text-xs mt-3'
                        >
                            <div className='content__card conversation__table max-h-112.5 overflow-y-auto'>
                                <table className='w-full'>
                                    <thead>
                                        <tr>
                                            <td>Name</td>
                                            <td>Email</td>
                                            <td>Phone</td>
                                            <td>Address</td>
                                            <td>Status</td>
                                            <td align='right'>Action</td>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {
                                            data.map(d => {
                                                return (
                                                    <tr key={d._id}>
                                                        <td>{d.name}</td>
                                                        <td>{d.email}</td>
                                                        <td>{d.phone}</td>
                                                        <td>{d.address || "--"}</td>
                                                        <td>
                                                            {
                                                                <span className='capitalize badge badge-green'>
                                                                    {d.status === true ? "Active" : "Inactive"}
                                                                </span>
                                                            }
                                                        </td>
                                                        <td align='right'>
                                                            <div className='w-full flex items-center justify-end gap-2'>
                                                                <button
                                                                    title='Edit'
                                                                    className='cursor-pointer w-6.25 h-6.25 rounded bg-blue-500 hover:bg-blue-400 text-white flex items-center justify-center'
                                                                    onClick={() => {
                                                                        setEditedData(d)
                                                                        setAgentDialog(true);
                                                                    }}
                                                                >
                                                                    <HiOutlinePencilAlt size={15} />
                                                                </button>
                                                                <button
                                                                    title='Delete'
                                                                    className='cursor-pointer w-6.25 h-6.25 rounded bg-red-500 hover:bg-red-400 text-white flex items-center justify-center'
                                                                    onClick={() => {
                                                                        setConfirmDialog(true);
                                                                        setSelectedId(d._id)
                                                                    }}
                                                                >
                                                                    <FaRegTrashAlt size={15} />
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                )
                                            })
                                        }
                                    </tbody>
                                </table>
                            </div>
                        </motion.section>
                    )}
                </main>
            </div>
            <Toast
                message={toast.message}
                type={toast.type}
                isVisible={toast.isVisible}
                onClose={hideToast}
            />
        </div>
    )
}

export default Agent
