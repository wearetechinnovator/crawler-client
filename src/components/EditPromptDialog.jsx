import React, { useEffect, useState } from 'react';
import { motion } from "motion/react";
import { IoClose } from 'react-icons/io5';



const EditPromptDialog = ({ value, open, setOpen, getData }) => {
    const [data, setData] = useState('');


    useEffect(() => {
        if (value) setData(value)
    }, [value])

    const saveData = () => {
        if (!data) return alert("Please write your prmopt!");
        getData(data);
    }

    const resetData = async () => {
        const URL = "";
        const req = await fetch(URL, { headers: { "x-crawler": "key" } });
        const res = await req.json();

        if (req.status !== 200 || res.err) {
            alert(res.err);
        }

        setData(res.data);
    }

    const colseDialog = () => {
        setOpen(false);
    }


    if (!open) {
        return;
    }

    return (
        <div onClick={colseDialog} className='w-full h-full bg-[#00000027] z-99999 absolute top-0 flex items-center justify-center backdrop-blur-[2px]' >
            <motion.div
                className='rounded-lg bg-white w-[40%] p-6 relative'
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
                <textarea
                    placeholder='write your prompt here.'
                    rows={18}
                    value={data}
                    onChange={(e) => setData(e.target.value)}
                    className='w-full border border-blue-400 text-xs p-2 rounded outline-none mt-4'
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

export default EditPromptDialog