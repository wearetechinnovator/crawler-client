import React, { useEffect, useState } from 'react';
import { motion } from "motion/react";
import { IoClose } from 'react-icons/io5';
import moment from 'moment/moment';



const ViewCrawlLogDialog = ({ data, open, setOpen, }) => {
    const colseDialog = () => {
        setOpen(false);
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

                <h1 className='font-semibold'>Crawled URL</h1>
                <p className='text-sm text-gray-500 mt-1'>All URLs that have been crawled.</p>

                <div className='max-h-60 overflow-y-auto w-full mt-5'>
                    <ul className='text-xs leading-7'>
                        {
                            data?.map((d, i) => {
                                return <li key={i} className='odd:bg-gray-100 hover:bg-gray-100 px-3 py-1 flex justify-between items-center'>
                                    <a href={d.url} target='_blank' className='inline-block underline text-blue-600'>{d.url}</a>
                                    {moment.utc(d.time).format("HH:mm:ss")}
                                </li>
                            })
                        }
                    </ul>
                </div>

            </motion.div>
        </div>
    )
}

export default ViewCrawlLogDialog;