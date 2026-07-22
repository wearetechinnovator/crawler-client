import React, { useRef, useState } from 'react';
import Cookies from 'js-cookie';


import { BsChatLeft } from "react-icons/bs";
import { BsRobot } from "react-icons/bs";
import { FaCircle } from "react-icons/fa6";
import { MdClose } from "react-icons/md";
import { SiGooglegemini } from "react-icons/si";
import { IoSendSharp } from "react-icons/io5";
import { FaUser } from "react-icons/fa6";
import { IoSearchOutline } from "react-icons/io5";


const ChatPreview = () => {
    const token = Cookies.get('crawlid');
    const propertyId = window.localStorage.getItem('current-prop');
    const [chatOpen, setChatOpen] = useState(true);
    const [loading, setLoading] = useState(false);
    const chatBodyRef = useRef(null);

    const chatIconPreviewCls = {
        position: 'absolute',
        right: '10px',
        bottom: '10px',
        zIndex: '9999',
        width: '30px',
        height: '30px',
        backgroundColor: '#0B1C30',
        borderRadius: '5px',
        color: 'white',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        fontSize: '20px',
        fontWeight: 'bold',
        cursor: 'pointer',
        overflow: 'hidden',
        boxShadow: '5px 8px 15px rgb(53, 52, 52)',
    }

    const chatMainCls = {
        width: "200px",
        height: "250px",
        borderRadius: "10px",
        border: "1px solid lightgray",
        backgroundColor: "#FAFBFF",
        position: "absolute",
        right: "15px",
        bottom: "50px",
        zIndex: 9999,
        boxShadow: "3px 3px 3px lightgrey",
        overflow: "hidden",
    }

    const chatHeaderCls = {
        width: "100%",
        padding: "5px",
        backgroundColor: "#0B1C30",
        borderTopLeftRadius: "7px",
        borderTopRightRadius: "7px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        fontSize: '13px'
    }

    const chatBody = {
        padding: "5px",
        display: "flex",
        flexDirection: "column",
        gap: "15px",
        minHeight: "320px",
        maxHeight: "320px",
        overflowY: "auto",
        backgroundColor: "rgba(255, 255, 255, 0.281)",
    }

    const systemChatContent = {
        maxWidth: "90%",
        padding: "5px",
        borderTopRightRadius: "25px",
        borderBottomLeftRadius: "25px",
        borderBottomRightRadius: "25px",
        border: "1px solid rgba(211, 211, 211, 0.5)",
        fontSize: "10px",
    }

    const userChatContent = {
        maxWidth: "90%",
        padding: "5px",
        borderTopLeftRadius: "25px",
        borderBottomRightRadius: "25px",
        borderBottomLeftRadius: "25px",
        border: "1px solid rgba(211, 211, 211, 0.5)",
        fontSize: "10px",
    }

    const chatFooterCls = {
        position: "absolute",
        bottom: 0,
        right: 0,
        width: "100%",
        padding: "5px",
        backgroundColor: "white",
        borderBottomLeftRadius: "7px",
        borderBottomRightRadius: "7px",
        borderTop: "1px solid lightgrey",
    }


    return (
        <>
            <div className="window__view">
                <div className="header">
                    {/* Action icons */}
                    <div className='flex items-center gap-1.5'>
                        <div className='icons'></div>
                        <div className='icons'></div>
                        <div className='icons'></div>
                    </div>
                    {/* Searchbox */}
                    <div className='search'>
                        <IoSearchOutline />
                        <p>http://yourwebsite.com</p>
                    </div>
                </div>

                {/* Chat Preview */}

                {
                    chatOpen && (
                        <div style={chatMainCls}>
                            <div style={chatHeaderCls}>
                                <div className='flex items-center gap-4'>
                                    <div className='w-7 h-7 rounded-md bg-[#004AC6] text-white grid place-items-center'>
                                        <BsRobot size={18} />
                                    </div>
                                    <div className='text-white'>
                                        <h1 className='text-xs'>CrawlBot AI</h1>
                                        <p className='text-[10px]'>
                                            <FaCircle size={7} className='text-green-600 inline mr-1 active__icon' />
                                            Active
                                        </p>
                                    </div>
                                </div>
                                <button className='text-white cursor-pointer p-2' onClick={() => setChatOpen(false)}>
                                    <MdClose />
                                </button>
                            </div>

                            <div style={chatBody} ref={chatBodyRef}>
                                <div className='system__chat'>
                                    <SiGooglegemini className='gemini__icon' size={12} />
                                    <div style={systemChatContent}>
                                        Hello world
                                    </div>
                                </div>
                                <div className='user__chat'>
                                    <div style={userChatContent}>Hello Earth</div>
                                    <FaUser className='user__icon' size={12} />
                                </div>
                            </div>

                            <div style={chatFooterCls}>
                                <div className='w-full flex items-center justify-between border rounded-xl p-1 px-1.5 border-gray-200 focus-within:border-blue-500'>
                                    <input type="text"
                                        placeholder='Ask a question...'
                                        className='border-none outline-none text-xs w-[90%]'
                                    />
                                    <button
                                        className='cursor-pointer text-blue-800'>
                                        <IoSendSharp size={15} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )
                }
                <div
                    style={chatIconPreviewCls}
                    className={`chat__icon__preview ${chatOpen && 'active'}`}
                    onClick={() => setChatOpen(!chatOpen)}
                >
                    <BsChatLeft className={`icon ${chatOpen && 'active'}`} />
                </div>

            </div>

        </>
    )
}

export default ChatPreview;