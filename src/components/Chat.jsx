import React, { useEffect, useRef, useState } from 'react';
import { BsChatLeft } from "react-icons/bs";
import { BsRobot } from "react-icons/bs";
import { FaCircle } from "react-icons/fa6";
import { MdClose } from "react-icons/md";
import { SiGooglegemini } from "react-icons/si";
import { IoSendSharp } from "react-icons/io5";
import { FaUser } from "react-icons/fa6";
import useToast from '../hooks/useToast';
import Toast from './Toast';
import Cookies from 'js-cookie';
import gemini from '../assets/img/gemini.svg';
import ReactMarkdown from "react-markdown";
import { useSelector } from 'react-redux';
import DynamicForm from './DynamicForm';
import DynamicInfoTable from './DynamicInfoTable';




const Chat = () => {
    const token = Cookies.get('crawlid');
    const propertyId = window.localStorage.getItem('current-prop');
    const { toast, showToast, hideToast } = useToast();
    const [chatOpen, setChatOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const defaultChat = {
        type: "system",
        chat: "Hello! I'm your CrawlBot AI assistant. How can I help optimize your property settings today?"
    };
    const [chats, setChats] = useState(() => {
        const savedChats = sessionStorage.getItem(`chat_${propertyId}`);
        if (savedChats) {
            return JSON.parse(savedChats);
        }

        return [defaultChat];
    });
    const [query, setQuery] = useState('');
    const chatBodyRef = useRef(null);
    const property = useSelector((state) => state.property.properties.find(
        (p) => p._id.toString() === propertyId?.toString()
    ));
    const [dynamicFormFields, setDynamicFormFields] = useState({});
    const [widgetSettings, setWidgetSettings] = useState({});




    // Get Settings;
    useEffect(() => {
        (async () => {
            try {
                setLoading(true);
                const URL = `${import.meta.env.VITE_API_URL}/api/v1/widget/get-settings/${propertyId}`;
                const req = await fetch(URL, {
                    headers: {
                        "Content-Type": 'application/json',
                        "x-crawler": token
                    }
                })
                const res = await req.json();
                if (req.status === 200 || !res.err) {
                    setWidgetSettings({
                        ...res.data
                    })
                }
            } catch (err) {
                return showToast({ message: "Something went wrong", type: 'error' });
            } finally {
                setLoading(false)
            }
        })()
    }, [])



    useEffect(() => {
        if (chatBodyRef.current) {
            chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
        }
    }, [chats, loading]);

    // Save to Session storage
    useEffect(() => {
        const allChats = JSON.stringify(chats);
        window.sessionStorage.setItem(`chat_${propertyId}`, allChats);
    }, [chats])


    const typeMessage = async (message) => {
        let current = "";

        setChats((pv) => [
            ...pv,
            { type: "system", chat: "" }
        ]);

        for (let i = 0; i < message.length; i++) {
            current += message[i];

            setChats((pv) => {
                const updated = [...pv];
                updated[updated.length - 1].chat = current;
                return [...updated];
            });

            await new Promise(resolve => setTimeout(resolve, 20));
        }
    };


    const sendQuery = async () => {
        if (!query) {
            return showToast({ message: "Please ask anything..", type: 'error' });
        }

        setChats((pv) => {
            return [...pv, { type: 'user', chat: query }]
        })
        setQuery("");

        try {
            setLoading(true);
            const chatHistory = sessionStorage.getItem(`chat_${propertyId}`);
            const chatId = `chat_${propertyId}`
            const URL = `${import.meta.env.VITE_API_URL}/api/v1/web/query`;
            const req = await fetch(URL, {
                method: "POST",
                headers: {
                    "Content-Type": 'application/json'
                },
                body: JSON.stringify({
                    token,
                    query,
                    history: chatHistory,
                    propertyId: propertyId,
                    chatId
                })
            })
            const res = await req.json();
            if (req.status !== 200) {
                showToast({ message: res.err, type: 'error' });
            }

            if (res.type === "msg") {
                await typeMessage(res.data);
                return;
            }


            await typeMessage(res.data);
            setChats((pv) => [
                ...pv,
                { type: "form", chat: res.hook, payload: null }
                // if form submit then `payload` have data
            ]);

            setDynamicFormFields(res.hook);

        } catch (error) {
            showToast({ message: "Something went wrong!", type: 'error' });
        } finally {
            setLoading(false);
        }
    }




    if (property?.is_crawled !== "crawled") {
        return;
    }

    return (
        <>
            {
                chatOpen && (
                    <div className='chat__main'>
                        <div className='chat__header'>
                            <div className='flex items-center gap-4'>
                                <div className='w-8.75 h-8.75 rounded-lg bg-[#004AC6] text-white grid place-items-center'>
                                    <BsRobot size={20} />
                                </div>
                                <div className='text-white'>
                                    <h1>CrawlBot AI</h1>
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

                        <div className="chat__body" ref={chatBodyRef}>
                            {
                                chats?.map((c, index) => {
                                    return (
                                        c.type === "system" ? (
                                            <div className='system__chat'>
                                                {
                                                    (chats.length - 1 === index && loading) ? (
                                                        <img src={gemini} className='h-12.5' />
                                                    ) : (
                                                        // <SiGooglegemini className='gemini__icon' size={20} />
                                                        null
                                                    )
                                                }
                                                <div className='content'>
                                                    <ReactMarkdown>
                                                        {c.chat}
                                                    </ReactMarkdown>
                                                </div>
                                            </div>
                                        ) : c.type === "form" ? (
                                            (() => {
                                                if (c.payload) {
                                                    return <DynamicInfoTable payload={c.payload} />
                                                } else {
                                                    return <DynamicForm
                                                        data={c.chat || []}
                                                        onSubmit={(data) => {
                                                            const { msg, payload } = data;
                                                            typeMessage(msg);
                                                            setChats(pv => {
                                                                const chats = [...pv];
                                                                chats[index].payload = payload;
                                                                return chats;
                                                            })
                                                        }}
                                                    />
                                                }
                                            })()
                                        ) : (
                                            <div className='user__chat'>
                                                <div className='content'>{c.chat}</div>
                                                {/* <FaUser className='user__icon' size={18} /> */}
                                            </div>
                                        )

                                    )
                                })
                            }
                        </div>

                        <div className="chat__footer">
                            <div className='w-full flex items-center justify-between border rounded-xl p-2 border-gray-200 focus-within:border-blue-500'>
                                <input type="text"
                                    placeholder='Ask a question...'
                                    className='border-none outline-none text-sm w-[90%]'
                                    value={query}
                                    onChange={(e) => {
                                        setQuery(e.target.value);
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                            sendQuery();
                                        }
                                    }}
                                />
                                <button
                                    onClick={sendQuery}
                                    className='cursor-pointer text-blue-800'>
                                    <IoSendSharp size={22} />
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }
            <div className={`chat__icon ${chatOpen && 'active'}`} onClick={() => setChatOpen(!chatOpen)}>
                <BsChatLeft
                    className={`icon ${chatOpen && 'active'}`}
                />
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

export default Chat;