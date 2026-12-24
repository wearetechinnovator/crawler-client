import React from 'react';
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
                className='rounded-lg bg-white w-[70%] p-6 relative'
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

                <div className='max-h-60 overflow-auto w-full mt-5'>
                    <table className='w-full min-w-[32rem] table-fixed text-left text-xs leading-5'>
                        <thead className='sticky top-0 bg-gray-100 text-gray-700'>
                            <tr>
                                <th scope='col' className='w-1/3 px-3 py-2 font-semibold'>Page Title</th>
                                <th scope='col' className='px-3 py-2 font-semibold'>Page URL</th>
                                <th scope='col' className='w-40 px-3 py-2 text-right font-semibold'>Time Taken to Crawl</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data?.map((d, i) => (
                                <tr key={i} className='even:bg-gray-50 hover:bg-gray-100'>
                                    <td className='px-3 py-2 wrap-anywhere'>{d?.title}</td>
                                    <td className='px-3 py-2 wrap-anywhere'>
                                        <a href={d.url} target='_blank' rel='noopener noreferrer' className='underline text-blue-600'>
                                            {d.url}
                                        </a>
                                    </td>
                                    <td className='px-3 py-2 text-right tabular-nums'>
                                        {moment.utc(d.time).format("HH:mm:ss")}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

            </motion.div>
        </div>
    )
}

export default ViewCrawlLogDialog;