import Navbar from '@/components/Navbar'
import Sidebar from '@/components/Sidebar'
import React, { useEffect, useState } from 'react';
import { motion } from "motion/react";
import Cookies from 'js-cookie';
import moment from 'moment/moment';
import { pageLimit } from '@/helper/constants';
import { getDuration } from '@/helper/getDuration';
import useToast from '@/hooks/useToast';
import Toast from '@/components/Toast';
import Pagination from '@/components/Pagination';

import { HiOutlineChatBubbleLeftRight } from "react-icons/hi2";
import { FaAngleRight } from "react-icons/fa6";
import { FiUser } from "react-icons/fi";
import { RiRobot3Line } from "react-icons/ri";
import { BiArrowBack } from "react-icons/bi";
import { BsDatabaseUp } from "react-icons/bs";
import { PiMicrosoftExcelLogo } from "react-icons/pi";
import { IoMdAdd } from 'react-icons/io';




const DataSource = () => {
    const token = Cookies.get('crawlid');
    const propertyId = window.localStorage.getItem('current-prop');
    const { toast, showToast, hideToast } = useToast();
    const [conversationDetails, setConversationDetails] = useState(false);
    const [loading, setLoading] = useState(false);
    const [conversation, setConversation] = useState([]);
    const [paginateInfo, setPaginateInfo] = useState({
        page: 1, limit: 5, total: null
    })





    // Get Settings;
    useEffect(() => {
        (async () => {
            try {
                setLoading(true);
                const URL = `${import.meta.env.VITE_API_URL}/api/v1/web/get-conversation/${propertyId}?page=${paginateInfo.page}&limit=${paginateInfo.limit}`;
                const req = await fetch(URL, {
                    headers: {
                        "Content-Type": 'application/json',
                        "x-crawler": token
                    }
                })
                const res = await req.json();
                if (req.status !== 200 || res.err) {
                    return showToast({ message: res.err, type: 'error' });
                }

                setConversation(res.data);
                setPaginateInfo({
                    page: res.page,
                    limit: res.limit,
                    total: res.total
                })
            } catch (err) {
                return showToast({ message: "Something went wrong", type: 'error' });
            } finally {
                setLoading(false)
            }
        })()
    }, [paginateInfo.page, paginateInfo.limit])


    return (
        <>
            <div className="min-h-screen bg-background text-on-background flex relative">
                <Sidebar activeTab={'datasource'} />
                <div className="content__body">
                    <Navbar />
                    <main>
                        <section className='w-full'>
                            <div className="flex justify-between items-center w-full">
                                <div>
                                    <div className='flex items-center gap-2'>
                                        <h1 className="text-xl font-bold text-on-surface tracking-tight font-sans">
                                            Data Source
                                        </h1>
                                        <div className=' w-6.5 h-6.5 bg-blue-50 p-1 flex items-center justify-center rounded'>
                                            <BsDatabaseUp className='text-blue-500' size={20} />
                                        </div>
                                    </div>
                                    <p className='text-xs text-gray-500 mt-2'>
                                        CrawlBot AI uses the knowledge you add here to answer your customers' questions.
                                    </p>
                                </div>
                                <button
                                    onClick={() => navigate('/webhook-add')}
                                    className='bg-blue-600 hover:bg-blue-500 rounded text-white px-3 py-1.5 text-xs font-bold cursor-pointer flex items-center gap-1.5'>
                                    <IoMdAdd className='inline' size={20} />
                                    Add Knowledge
                                </button>
                            </div>
                        </section>

                        {/* Conversation List Table */}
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
                                <div className="flex justify-end gap-2 mb-4">
                                    <button className='export'>
                                        <PiMicrosoftExcelLogo size={18} className='inline mr-1' />
                                        Export Excel
                                    </button>
                                </div>
                                <table className='w-full'>
                                    <thead>
                                        <tr>
                                            <td width={'20px'}>ID</td>
                                            <td>Name</td>
                                            <td>Source</td>
                                            <td>Last updated</td>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {
                                            conversation?.map((c, _) => {
                                                return (
                                                    <tr key={c._id}
                                                        onClick={() => {
                                                            setConversationDetails(c)
                                                        }}
                                                        className={`${conversationDetails._id === c._id && 'active'}`}
                                                    >
                                                        <td>
                                                            <p className='truncate max-w-32.5'>#{c.chat_id}</p>
                                                        </td>
                                                        <td>{c.ip_address}</td>
                                                        <td className='min-w-[5%]'>{moment(c.createdAt).format('D MMM YYYY, hh:mmA')}</td>
                                                        <td className='min-w-[10%]'>
                                                            <span className='badge badge-blue'>
                                                                {
                                                                    getDuration(
                                                                        c.messages[0].createdAt,
                                                                        c.messages[c.messages.length - 1].createdAt
                                                                    ).str
                                                                }
                                                            </span>
                                                            <FaAngleRight className='inline ml-2' />
                                                        </td>
                                                    </tr>
                                                )
                                            })
                                        }
                                    </tbody>
                                </table>

                                <div className='mt-3 flex items-center justify-between'>
                                    <select className='page__limit'
                                        onChange={(e) => {
                                            setPaginateInfo({
                                                ...paginateInfo,
                                                limit: Number(e.target.value)
                                            })
                                        }}
                                    >
                                        {
                                            pageLimit.map(p => {
                                                return <option value={p}>{p}</option>
                                            })
                                        }
                                    </select>

                                    <Pagination
                                        activePage={Number(paginateInfo.page)}
                                        dataLimit={Number(paginateInfo.limit)}
                                        totalData={Number(paginateInfo.total)}
                                        setActivePage={(p) => {
                                            setPaginateInfo({
                                                ...paginateInfo,
                                                page: p
                                            })
                                        }}
                                    />
                                </div>
                            </div>

                            {
                                conversationDetails && (
                                    <motion.div
                                        initial={{ y: 50, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        transition={{
                                            duration: 0.4,
                                            ease: "easeOut",
                                        }}
                                        className='content__card'
                                    >
                                        <div className='w-full border-b pb-2 mb-2 flex justify-between items-center'>
                                            <button
                                                onClick={() => setConversationDetails(false)}
                                                className='text-blue-500 border border-blue-500 rounded px-2 py-1 font-bold cursor-pointer'
                                            >
                                                <BiArrowBack className='inline' size={18} /> Back to List
                                            </button>
                                            <p className='text-black font-semibold ml-2 text-sm'>#{conversationDetails.chat_id}</p>
                                        </div>

                                        <div className='max-h-92.5 overflow-y-auto'>
                                            {
                                                conversationDetails.messages.map((cd, _) => {
                                                    return (() => {
                                                        if (cd.role === "bot") {
                                                            return (
                                                                <motion.div
                                                                    initial={{ x: -50, opacity: 0 }}
                                                                    animate={{ x: 0, opacity: 1 }}
                                                                    transition={{
                                                                        duration: 0.4,
                                                                        ease: "easeOut",
                                                                    }}
                                                                    className='system__chat mt-2'
                                                                >
                                                                    <RiRobot3Line
                                                                        className='user__icon bg-blue-50 w-7.5 h-7.5 rounded-full p-1'
                                                                        size={18}
                                                                    />
                                                                    <div className='content bg-gray-100'>
                                                                        {cd.content}

                                                                        <span className='text-[9px] mt-2 block text-gray-600'>
                                                                            {moment(cd.createdAt).format('hh:mmA')}
                                                                        </span>
                                                                    </div>
                                                                </motion.div>
                                                            )
                                                        }

                                                        else if (cd.role === "user") {
                                                            return (
                                                                <motion.div
                                                                    initial={{ x: 50, opacity: 0 }}
                                                                    animate={{ x: 0, opacity: 1 }}
                                                                    transition={{
                                                                        duration: 0.4,
                                                                        ease: "easeOut",
                                                                    }}
                                                                    className='user__chat mt-2'
                                                                >
                                                                    <div className='content bg-blue-100'>
                                                                        {cd.content}

                                                                        <span className='text-[9px] text-end text-gray-600 mt-1 block'>
                                                                            {moment(cd.createdAt).format('hh:mmA')}
                                                                        </span>
                                                                    </div>
                                                                    <FiUser
                                                                        className='user__icon bg-blue-50 w-7.5 h-7.5 rounded-full p-1'
                                                                        size={18}
                                                                    />
                                                                </motion.div>
                                                            )
                                                        }
                                                    })()

                                                })
                                            }
                                        </div>
                                    </motion.div>
                                )
                            }
                        </motion.section>
                    </main>
                </div>
            </div >
            <Toast
                message={toast.message}
                type={toast.type}
                isVisible={toast.isVisible}
                onClose={hideToast}
            />
        </>
    )
}

export default DataSource;