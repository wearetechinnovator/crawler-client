import React, { useEffect, useState } from 'react';
import { motion } from "motion/react";
import { IoClose } from 'react-icons/io5';
import useToast from '@/hooks/useToast';
import Toast from './Toast';
import Cookies from 'js-cookie';


const AddAgentDialog = ({ data, getData, open, setOpen, }) => {
    const token = Cookies.get('crawlid');
    const propertyId = localStorage.getItem('current-prop');
    const [loading, setLoading] = useState(false);
    const { toast, showToast, hideToast } = useToast();
    const [formData, setFormDta] = useState({
        name: '', email: '', phone: '', password: '', address: '', status: 'true'
    })


    useEffect(() => {
        if (!data) return;
        setFormDta(data);
    }, [data])

    const colseDialog = () => {
        setOpen(false);
    }

    const handleSubmit = async () => {
        if (!formData.name) {
            return showToast({
                message: "Please enter agent name",
                type: 'error'
            });
        }

        if (!formData.email) {
            return showToast({
                message: "Please enter agent email",
                type: 'error'
            });
        }

        if (!formData.phone) {
            return showToast({
                message: "Please enter agent phone",
                type: 'error'
            });
        }

        if (!formData.password) {
            return showToast({
                message: "Please enter agent password",
                type: 'error'
            });
        }

        try {
            setLoading(true);
            const url = `${import.meta.env.VITE_API_URL}/api/v1/agent`;
            const req = await fetch(url, {
                method: 'POST',
                headers: {
                    "Content-Type": 'application/json'
                },
                body: JSON.stringify({ ...formData, propertyId, token })
            })
            const res = await req.json()
            if (req.status !== 200) {
                return showToast({
                    message: res.err,
                    type: 'error'
                });
            }

            showToast({ message: res.msg, type: 'success' });

            getData(res.data);
            resetData();
        } catch (err) {
            return showToast({
                message: "Something went wrong, data not fetch",
                type: 'error'
            });
        } finally {
            setLoading(false)
        }
    }

    const handleUpdate = async () => {
        if (!formData.name) {
            return showToast({ message: "Please enter agent name", type: 'error' });
        }

        if (!formData.email) {
            return showToast({ message: "Please enter agent email", type: 'error' });
        }

        if (!formData.phone) {
            return showToast({ message: "Please enter agent phone", type: 'error' });
        }

        try {
            setLoading(true);
            const url = `${import.meta.env.VITE_API_URL}/api/v1/agent`;
            const req = await fetch(url, {
                method: 'PATCH',
                headers: {
                    "Content-Type": 'application/json'
                },
                body: JSON.stringify({ ...formData, propertyId, token, id: data._id })
            })
            const res = await req.json()
            if (req.status !== 200) {
                return showToast({
                    message: res.err,
                    type: 'error'
                });
            }

            showToast({ message: res.msg, type: 'success' });
            getData(res.data, true);
        } catch (err) {
            return showToast({
                message: "Something went wrong, data not fetch",
                type: 'error'
            });
        } finally {
            setLoading(false)
        }
    }

    const resetData = () => {
        setFormDta({
            name: '', email: '', phone: '', password: '', address: '', status: 'true'
        })
    }

    if (!open) {
        return;
    }

    return (
        <div onClick={colseDialog} className='w-full h-full bg-[#00000027] z-99999 absolute top-0 flex items-center justify-center backdrop-blur-[2px]' >
            <motion.div
                className='rounded-lg bg-white w-[50%] p-6 relative'
                initial={{ y: -100 }}
                animate={{ y: 0 }}
                transition={{
                    duration: 0.4,
                    ease: "easeOut",
                }}
                onClick={(e) => { e.stopPropagation() }}
            >
                <div onClick={colseDialog}
                    className='absolute bg-white p-1 rounded-full shadow -top-3 -right-3 cursor-pointer hover:text-red-400'>
                    <IoClose size={20} />
                </div>

                <h1 className='font-semibold'>Add Agent</h1>
                <p className='text-sm text-gray-500 mt-1'>Add new user agent</p>

                <div className='max-h-70 overflow-y-auto w-full mt-5'>
                    <div className='w-full grid grid-cols-1 md:grid-cols-2 gap-3'>
                        <div>
                            <p className='text-xs font-semibold'>Name *</p>
                            <input type="text"
                                className='w-full mt-1 border border-gray-200 rounded p-2 text-xs outline-none text-gray-600 font-semibold'
                                value={formData.name}
                                onChange={(e) => setFormDta({ ...formData, name: e.target.value })}
                            />
                        </div>
                        <div>
                            <p className='text-xs font-semibold'>Email *</p>
                            <input type="email"
                                className='w-full mt-1 border border-gray-200 rounded p-2 text-xs outline-none text-gray-600 font-semibold'
                                value={formData.email}
                                onChange={(e) => setFormDta({ ...formData, email: e.target.value })}
                            />
                        </div>
                        <div>
                            <p className='text-xs font-semibold'>Phone *</p>
                            <input type="text"
                                className='w-full mt-1 border border-gray-200 rounded p-2 text-xs outline-none text-gray-600 font-semibold' value={formData.phone}
                                onChange={(e) => setFormDta({ ...formData, phone: e.target.value })}
                            />
                        </div>
                        {
                            !data ? (
                                <div>
                                    <p className='text-xs font-semibold'>Password *</p>
                                    <input type="password"
                                        className='w-full mt-1 border border-gray-200 rounded p-2 text-xs outline-none text-gray-600 font-semibold'
                                        value={formData.password}
                                        onChange={(e) => setFormDta({ ...formData, password: e.target.value })}
                                    />
                                </div>
                            ):(
                                <div>
                                    <p className='text-xs font-semibold'>Status</p>
                                    <select
                                        className='w-full mt-1 border border-gray-200 rounded p-2 text-xs outline-none text-gray-600 font-semibold'
                                        value={formData.status}
                                        onChange={(e) => setFormDta({ ...formData, status: e.target.value })}
                                    >
                                        <option value="true">Active</option>
                                        <option value="false">Inactive</option>
                                    </select>
                                </div>
                            )
                        }
                    </div>
                    <div className='mt-3'>
                        <p className='text-xs font-semibold'>Address</p>
                        <textarea
                            className='w-full mt-1 border border-gray-200 rounded p-2 text-xs outline-none text-gray-600 font-semibold'
                            value={formData.address}
                            onChange={(e) => setFormDta({ ...formData, address: e.target.value })}
                        ></textarea>
                    </div>

                    <div className='mt-4 w-full flex items-center justify-end gap-2 text-xs'>
                        <button
                            onClick={colseDialog}
                            className='px-2.5 py-1.5 text-white rounded bg-red-500 cursor-pointer'>
                            Close
                        </button>
                        <button
                            onClick={data ? handleUpdate : handleSubmit}
                            className='px-2.5 py-1.5 text-white rounded bg-blue-600 cursor-pointer'>
                            Save
                        </button>
                    </div>
                </div>
            </motion.div>
            <Toast
                message={toast.message}
                type={toast.type}
                isVisible={toast.isVisible}
                onClose={hideToast}
            />
        </div>
    )
}

export default AddAgentDialog;