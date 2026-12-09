import Navbar from '@/components/agent/Navbar';
import Sidebar from '@/components/agent/Sidebar';
import Toast from '@/components/Toast';
import React, { useEffect, useState } from 'react';
import { FaCheckCircle } from 'react-icons/fa';
import { FiSend } from 'react-icons/fi';
import { HiMiniChatBubbleLeftRight } from 'react-icons/hi2';
import { io } from 'socket.io-client';
import Cookies from 'js-cookie';
import useToast from '@/hooks/useToast';



const AgentChat = () => {
    const token = Cookies.get('agent_token');
    const { toast, showToast, hideToast } = useToast();
    const [pendingCustomerQueue, setPendingCustomerQueue] = useState([]);


    const timeLeft = (time) => {
        const elapsed = Date.now() - time;

        const minutes = Math.floor(elapsed / 60000);
        const seconds = Math.floor((elapsed % 60000) / 1000);

        return `${minutes > 0 ? `${minutes}m ` : ""} ${seconds}s`;
    }

    // Get Pending message;
    useEffect(() => {
        (async () => {
            try {
                const url = `${import.meta.env.VITE_API_URL}/api/v1/agent/queue-chat`;
                const req = await fetch(url, {
                    headers: { "x-crawler": token }
                })
                const res = await req.json();
                if (req.status !== 200) {
                    return showToast({ message: res.err, type: 'error' });
                }

                setPendingCustomerQueue(pv => [...pv, ...res.data]);

                console.log(res.data)

            } catch (err) {
                console.log(err)
                return showToast({
                    message: "Something went wrong, Queue message not fetch!",
                    type: 'error'
                });
            }
        })()
    }, [])

    useEffect(() => {
        const socket = io(import.meta.env.VITE_API_URL);

        socket.on("new_customer_join", (data) => {
            console.log("New customer", data);

            setPendingCustomerQueue(pv => {
                return [...pv, data]
            });
        })
    }, [])


    return (
        <>
            <div className="h-screen w-full bg-background text-on-background flex fixed">
                <Sidebar activeTab={'chat'} />
                <div className="content__body">
                    <Navbar />
                    <main>
                        <section className='w-full flex items-start gap-3'>
                            {/* =====================[CHAT QUEUE]=================== */}
                            {/* ==================================================== */}
                            <div className='w-[25%] bg-white shadow rounded-md h-[87vh] max-h-[87vh] overflow-hidden'>
                                <div className='p-3 shadow w-full flex items-center justify-between'>
                                    <h1 className='text-gray-600'>
                                        <HiMiniChatBubbleLeftRight
                                            className='inline -mt-0.5 mr-1'
                                            size={20}
                                        />
                                        Chat Queue
                                    </h1>

                                    <div className='px-1 py-0.5 rounded-full bg-blue-400 text-xs flex items-center justify-center text-white'>
                                        {pendingCustomerQueue.length}
                                    </div>
                                </div>

                                <ul className='overflow-y-auto max-h-[78vh]'>
                                    {
                                        pendingCustomerQueue.map((q, i) => {
                                            return (
                                                <li key={q._id} className='p-3 border-b border-b-gray-100 text-sm hover:bg-gray-50 w-full'>
                                                    <div className='w-full flex items-center justify-between'>
                                                        <p className='text-xs font-semibold!'>{q.chat_id}</p>
                                                        <p className='text-xs text-teal-800'>{timeLeft(Number(q.join_date))} wait</p>
                                                    </div>
                                                    <div className='w-full flex items-center justify-between'>
                                                        <p className='text-xs truncate w-[70%]'>{q.last_msg}</p>
                                                        <button className='bg-teal-700 text-white rounded-md px-2 py-1 text-xs mt-2 cursor-pointer active:bg-teal-600'>
                                                            Join
                                                        </button>
                                                    </div>
                                                </li>
                                            )
                                        })
                                    }
                                </ul>
                            </div>

                            {/* ========================[CHAT]====================== */}
                            {/* ===================================================== */}
                            <div className='w-[50%] relative bg-white shadow rounded-md h-[87vh] max-h-[87vh] overflow-y-auto'>
                                {/* Chat header */}
                                <div className='p-2.5 shadow w-full flex items-center justify-between'>
                                    <h1 className='text-black'>
                                        <HiMiniChatBubbleLeftRight
                                            className='inline -mt-0.5 mr-1 text-gray-600'
                                            size={20}
                                        />
                                        <span className='text-sm'>#CHAT 2S5D4FA58D76A4D6</span>
                                    </h1>

                                    <button className='bg-teal-700 text-white rounded-md px-2 py-1.5 text-xs cursor-pointer active:bg-teal-600'>
                                        <FaCheckCircle className='inline mr-1 -mt-0.5' />
                                        Resolve chat
                                    </button>
                                </div>

                                {/* Chat body */}
                                <div className='text-xs p-2 space-y-4 h-[80%] overflow-y-auto'>
                                    <div className='max-w-120'>
                                        <div className='bg-gray-100 rounded-md p-2'>
                                            Lorem ipsum dolor sit amet consectetur adipisicing elit. Minima quas explicabo quo a unde et perspiciatis tempore autem magni,
                                        </div>
                                        <p className='text-[10px] mt-1'>12:53 PM</p>
                                    </div>

                                    <div className='max-w-120 float-end'>
                                        <div className='bg-gray-200 rounded-md p-2'>Lorem ipsum dolor sit amet consectetur adipisicing elit. Minima quas explicabo quo a unde et perspiciatis tempore autem magni,</div>
                                        <p className='text-[10px] mt-1 text-right'>12:53 PM</p>
                                    </div>
                                </div>


                                {/* Chat footer */}
                                <div className='absolute w-full bottom-0 p-2 flex items-center gap-1 bg-white'>
                                    <textarea
                                        className='w-full outline-none border text-xs p-2 rounded-md'
                                        rows={1}
                                        placeholder='Write a reply...'
                                    ></textarea>

                                    <button className='bg-blue-700 text-white rounded-md px-2 py-1.75 text-xs cursor-pointer active:bg-blue-600 w-30'>
                                        Send reply
                                        <FiSend className='inline ml-1' size={17} />
                                    </button>
                                </div>
                            </div>

                            {/* =====================[CHAT SUMMERY]=================== */}
                            {/* ====================================================== */}
                            <div className='w-[25%] bg-white shadow rounded-md h-[87vh] max-h-[87vh] overflow-hidden'>
                                <div className='p-3 shadow w-full flex items-center justify-between'>
                                    <h1 className='text-gray-600'>
                                        <HiMiniChatBubbleLeftRight
                                            className='inline -mt-0.5 mr-1'
                                            size={20}
                                        />
                                        Previous Summary
                                    </h1>
                                </div>
                                <div className='text-xs p-2 space-y-3 h-[90%] overflow-y-auto'>
                                    <div className='max-w-120'>
                                        <div className='bg-gray-100 rounded-md p-2'>
                                            Lorem ipsum dolor sit amet consectetur adipisicing elit. Minima quas explicabo quo a unde et perspiciatis tempore autem magni,
                                        </div>
                                        <p className='text-[10px] mt-1'>
                                            <span className='bg-gray-200 px-1 border border-gray-300 rounded mr-1'>USER</span>
                                            12:53 PM
                                        </p>
                                    </div>

                                    <div className='max-w-120 float-end'>
                                        <div className='bg-gray-200 rounded-md p-2'>Lorem ipsum dolor sit amet consectetur adipisicing elit. Minima quas explicabo quo a unde et perspiciatis tempore autem magni,</div>
                                        <p className='text-[10px] mt-1 text-right'>
                                            <span className='bg-gray-200 px-1 border border-gray-300 rounded mr-1'>BOT</span>
                                            12:53 PM
                                        </p>
                                    </div>
                                </div>
                            </div>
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

export default AgentChat;
