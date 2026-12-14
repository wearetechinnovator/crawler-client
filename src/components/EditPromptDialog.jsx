import React, { useEffect, useState } from 'react';
import { motion } from "motion/react";
import { IoClose } from 'react-icons/io5';
import { RiAiGenerate2 } from 'react-icons/ri';
import { getConstantPrompt, polishUserPrompt } from '@/api/property';



const EditPromptDialog = ({ value, open, setOpen, getData, propertyId, showToast }) => {
    const [data, setData] = useState('');
    const [loading, setLoading] = useState('');


    useEffect(() => {
        if (open) setData(value?.trim() || "");
    }, [open, value])

    const saveData = async () => {
        if (!data.trim()) return showToast({ message: "Please enter a prompt.", type: "error" });
        if (await getData(data)) setOpen(false);
    }

    const resetData = async () => {
        try {
            const { res, status } = await getConstantPrompt();
            if (status !== 200) {
                return showToast({ message: res.err, type: 'error' });
            }

            setData(res.data?.trim());
            getData(res.data?.trim());
        } catch (err) {
            return showToast({ message: "Something went wrong", type: 'error' });
        }
    }

    const colseDialog = () => {
        setOpen(false);
    }

    const polishPrompt = async () => {
        try {
            setLoading(true);
            const { res, status } = await polishUserPrompt(propertyId, data);
            if (status !== 200) {
                return showToast({ message: res.err, type: 'error' });
            }

            setData(res.data);
        } catch (err) {
            return showToast({ message: "Something went wrong", type: 'error' });
        } finally {
            setLoading(false);
        }
    }


    if (!open) {
        return;
    }

    return (
        <div onClick={colseDialog} className='w-full h-full bg-[#00000027] z-99999 absolute top-0 flex items-center justify-center backdrop-blur-[2px]' >
            <motion.div
                className='rounded-lg bg-white w-[90%] lg:w-[40%] p-6 relative'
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

                <h1 className='font-semibold'>Edit System Prompt</h1>
                <p className='text-sm text-gray-500 mt-1'>Define how the AI should think and respond.</p>

                <button
                    onClick={polishPrompt}
                    className='text-xs mb-1 mt-3 float-end text-blue-400 cursor-pointer hover:underline'>
                    <RiAiGenerate2 className='inline' size={20} /> Improve with AI
                    {loading && <div className='loading spin-icon inline-block ml-1 -mb-0.5' />}
                </button>
                <textarea
                    placeholder='write your prompt here.'
                    rows={18}
                    value={data}
                    onChange={(e) => setData(e.target.value)}
                    className='w-full border border-blue-400 text-xs p-2 rounded outline-none'
                ></textarea>
                <div className='flex items-center justify-end text-sm gap-3 mt-1'>
                    <button
                        onClick={resetData}
                        className='bg-teal-500 hover:bg-blue-400 text-white rounded p-1.5 px-2 cursor-pointer'>
                        Reset
                    </button>
                    <button
                        onClick={saveData}
                        className='bg-blue-500 hover:bg-blue-400 text-white rounded p-1.5 px-2 cursor-pointer'>
                        Save
                    </button>
                </div>
            </motion.div>
        </div>
    )
}

export default EditPromptDialog;