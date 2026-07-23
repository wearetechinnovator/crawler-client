import React, { useEffect, useRef, useState } from 'react';
import Cookies from 'js-cookie';
import { chatIcons, sendIcons } from '@/helper/chatIcons';

import { BsChatLeft } from "react-icons/bs";
import { BsRobot } from "react-icons/bs";
import { FaCircle } from "react-icons/fa6";
import { MdClose } from "react-icons/md";
import { SiGooglegemini } from "react-icons/si";
import { IoSendSharp } from "react-icons/io5";
import { FaUser } from "react-icons/fa6";
import { IoSearchOutline } from "react-icons/io5";


const ChatPreview = ({ settings }) => {
    const token = Cookies.get('crawlid');
    const propertyId = window.localStorage.getItem('current-prop');
    const [chatOpen, setChatOpen] = useState(true);
    const [loading, setLoading] = useState(false);
    const chatBodyRef = useRef(null);

    const [initMessage, setInitMessage] = useState('')
    const [suggestQ, setSuggestQ] = useState([]);
    const [inputBg, setInputBg] = useState('transparent');
    const [ButtonIcon, setButtonIcon] = useState(null)



    const [chatIconPreviewCls, setChatIconPreviewCls] = useState({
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
    })

    const [chatMainCls, setChatMainCls] = useState({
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
    })

    const [launcherIconCls, setLauncherIconCls] = useState({
        color: 'white',
        fontSize: '18px'
    })

    const [chatHeaderCls, setChatHeaderCls] = useState({
        width: "100%",
        padding: "5px",
        backgroundColor: "#0B1C30",
        borderTopLeftRadius: "7px",
        borderTopRightRadius: "7px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        fontSize: '13px',
        color: 'white'
    })

    const [chatBody, setChatBody] = useState({
        padding: "5px",
        display: "flex",
        flexDirection: "column",
        gap: "15px",
        minHeight: "320px",
        maxHeight: "320px",
        overflowY: "auto",
        backgroundColor: "rgba(255, 255, 255, 0.281)",
    })

    const [systemChatContent, setSystemChatContent] = useState({
        maxWidth: "90%",
        padding: "5px",
        borderRadius: '25px',
        borderTopLeftRadius: '0px',
        border: "1px solid rgba(211, 211, 211, 0.5)",
        fontSize: "10px",
        textWrap: 'wrap',
        backgroundColor: 'white',
        color: 'black'
    })

    const [userChatContent, setUserChatContent] = useState({
        maxWidth: "90%",
        padding: "5px",
        borderRadius: '25px',
        borderTopRightRadius: '0px',
        border: "1px solid rgba(211, 211, 211, 0.5)",
        fontSize: "10px",
        textWrap: 'wrap',
        backgroundColor: 'white',
        color: 'black'
    })

    const [inputStyle, setInputStyle] = useState({

    })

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



    useEffect(() => {
        const [offset01 = 10, offset02 = 10] = (settings?.launcher_button_offset ?? []);

        // Launcher Settings;
        setChatIconPreviewCls(pv => {
            const iconStyle = { ...pv };

            if (settings?.launcher_button_color) {
                iconStyle.backgroundColor = settings.launcher_button_color
            }

            if (settings?.launcher_button_position) {
                iconStyle.top = "auto";
                iconStyle.bottom = "auto";
                iconStyle.left = "auto";
                iconStyle.right = "auto";

                switch (settings.launcher_button_position) {
                    case "bottom-right":
                        iconStyle.bottom = `${offset01}px`;
                        iconStyle.right = `${offset02}px`;
                        break;

                    case "bottom-left":
                        iconStyle.bottom = `${offset01}px`;
                        iconStyle.left = `${offset02}px`;
                        break;

                    case "top-left":
                        iconStyle.top = `${offset01}px`;
                        iconStyle.left = `${offset02}px`;
                        break;

                    case "top-right":
                        iconStyle.top = `${offset01}px`;
                        iconStyle.right = `${offset02}px`;
                        break;

                    default:
                        iconStyle.bottom = `${offset01}px`;
                        iconStyle.right = `${offset02}px`;
                }
            }

            if (settings?.launcher_button_size) {
                switch (settings.launcher_button_size) {
                    case 'large':
                        iconStyle.width = `${40}px`;
                        iconStyle.height = `${40}px`;
                        break;
                    case 'medium':
                        iconStyle.width = `${30}px`;
                        iconStyle.height = `${30}px`;
                        break;
                    case 'small':
                        iconStyle.width = `${25}px`;
                        iconStyle.height = `${25}px`;
                        break;
                    default:
                        iconStyle.width = `${30}px`;
                        iconStyle.height = `${30}px`;
                        break;
                }

            }

            if (settings?.launcher_button_shadow) {
                iconStyle.boxShadow = '5px 8px 15px rgb(53, 52, 52)';
            }
            if (!settings?.launcher_button_shadow) {
                iconStyle.boxShadow = 'none';
            }


            return iconStyle
        })

        // Chat main Body;
        setChatMainCls(pv => {
            const mainStyle = { ...pv };

            if (settings?.launcher_button_position) {
                mainStyle.top = "auto";
                mainStyle.bottom = "auto";
                mainStyle.left = "auto";
                mainStyle.right = "auto";

                switch (settings.launcher_button_position) {
                    case "bottom-right":
                        mainStyle.bottom = `${Number(offset01) + 50}px`;
                        mainStyle.right = `${offset02}px`;
                        break;

                    case "bottom-left":
                        mainStyle.bottom = `${Number(offset01) + 50}px`;
                        mainStyle.left = `${offset02}px`;
                        break;

                    case "top-left":
                        mainStyle.top = `${Number(offset01) + 50}px`;
                        mainStyle.left = `${offset02}px`;
                        break;

                    case "top-right":
                        mainStyle.top = `${Number(offset01) + 50}px`;
                        mainStyle.right = `${offset02}px`;
                        break;

                    default:
                        mainStyle.bottom = `${Number(offset01) + 50}px`;
                        mainStyle.right = `${offset02}px`;
                }
            }

            return mainStyle;
        })

        // Launcher SVG icon
        setLauncherIconCls(pv => {
            const iconStyle = { ...pv };

            if (settings?.launcher_icon_color) {
                iconStyle.color = settings.launcher_icon_color;
            }

            if (settings?.launcher_button_size) {
                switch (settings.launcher_button_size) {
                    case 'large':
                        iconStyle.fontSize = '25px'
                        break;
                    case 'medium':
                        iconStyle.fontSize = '19px'
                        break;
                    case 'small':
                        iconStyle.fontSize = '15px'
                        break;
                    default:
                        iconStyle.fontSize = '19px'
                }

            }

            return iconStyle
        })

        if (settings?.initial_message)
            setInitMessage(settings?.initial_message)
        if (!settings?.initial_message)
            setInitMessage('')

        if (settings?.suggested_questions)
            setSuggestQ(settings?.suggested_questions)
        if (settings?.suggested_questions.length < 1)
            setSuggestQ([])


        if (settings?.message_font_size) {
            setSystemChatContent(pv => {
                return {
                    ...pv,
                    fontSize: `${settings?.message_font_size}px`
                }
            })
            setUserChatContent(pv => {
                return {
                    ...pv,
                    fontSize: `${settings?.message_font_size}px`
                }
            })
        }

        if (settings?.message_font_family) {
            setSystemChatContent(pv => {
                return {
                    ...pv,
                    fontFamily: `${settings?.message_font_family}`
                }
            })
            setUserChatContent(pv => {
                return {
                    ...pv,
                    fontFamily: `${settings?.message_font_family}`
                }
            })
        }

        if (settings?.message_line_height) {
            setSystemChatContent(pv => {
                return {
                    ...pv,
                    lineHeight: `${Number(settings?.message_line_height) + 10}px`
                }
            })
            setUserChatContent(pv => {
                return {
                    ...pv,
                    lineHeight: `${Number(settings?.message_line_height) + 10}px`
                }
            })
        }

        if (settings?.input_area_bg) {
            setInputBg(settings.input_area_bg)
        }

        if (settings?.send_button_icon) {
            const icon = sendIcons.find(i => i.value === settings.send_button_icon)
            setButtonIcon(() => icon.icon)
        }

        if (settings?.header_bg) {
            setChatHeaderCls({
                ...chatHeaderCls,
                backgroundColor: settings?.header_bg
            })
        }

        if (settings?.header_text_bg) {
            setChatHeaderCls({
                ...chatHeaderCls,
                color: settings?.header_text_bg
            })
        }

        if (settings?.bot_bubble_bg) {
            setSystemChatContent({
                ...systemChatContent,
                backgroundColor: settings.bot_bubble_bg
            })
        }

        setSystemChatContent(pv => {
            const systemChat = { ...pv };

            if (settings?.bot_bubble_bg) {
                systemChat.backgroundColor = settings.bot_bubble_bg;
            }

            if (settings?.bot_bubble_text) {
                systemChat.color = settings.bot_bubble_text;
            }

            if (settings?.bubble_radius) {
                systemChat.borderRadius = `0px ${settings.bubble_radius}px ${settings.bubble_radius}px ${settings.bubble_radius}px`;
                systemChat.borderTopLeftRadius = '0px';
            }

            return systemChat;
        })

        setUserChatContent(pv => {
            const userChat = { ...pv };

            if (settings?.user_bubble_bg) {
                userChat.backgroundColor = settings.user_bubble_bg;
            }

            if (settings?.user_bubble_text) {
                userChat.color = settings.user_bubble_text;
            }

            if (settings?.bubble_radius) {
                userChat.borderRadius = `${settings.bubble_radius}px 0px ${settings.bubble_radius}px ${settings.bubble_radius}px`;
            }

            return userChat;
        })

        if (settings?.bubble_spacing) {
            setChatBody({
                ...chatBody,
                gap: `${settings.bubble_spacing}px`
            })
        }


    }, [settings])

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
                                    <div className='w-7 h-7 rounded-md bg-[#004AC6] text-white grid place-items-center overflow-hidden'>
                                        {
                                            settings?.header_logo ? (
                                                <img src={settings?.header_logo} />
                                            ) : <BsRobot size={18} />
                                        }
                                    </div>
                                    <div>
                                        <h1 className='text-xs'>
                                            {settings?.bot_name ? settings?.bot_name : 'CrawlBot AI'}
                                        </h1>
                                        <p className='text-[10px]'>
                                            {
                                                settings?.online_status && (
                                                    <FaCircle size={7} className='text-green-600 inline mr-1 active__icon' />
                                                )
                                            }
                                            {settings?.subtitle ? settings?.subtitle : 'Active'}
                                        </p>
                                    </div>
                                </div>
                                {
                                    settings?.close_button && (
                                        <button
                                            className='text-white cursor-pointer p-2'
                                            onClick={() => setChatOpen(false)}
                                        >
                                            <MdClose />
                                        </button>
                                    )
                                }
                            </div>


                            <div style={chatBody} ref={chatBodyRef}>
                                {
                                    initMessage && (
                                        <div className='system__chat'>
                                            <SiGooglegemini className='gemini__icon' size={12} />
                                            <div style={systemChatContent}>
                                                {initMessage}
                                            </div>
                                        </div>
                                    )
                                }

                                <div className='user__chat'>
                                    <div style={userChatContent}>Hello Earth</div>
                                    <FaUser className='user__icon' size={12} />
                                </div>
                            </div>


                            <div className='w-full flex items-center justify-end gap-1 flex-wrap absolute bottom-10 right-1 text-[10px]'>
                                {
                                    suggestQ.map((sq, index) => {
                                        return (
                                            <button key={index} className='cursor-pointer rounded border border-blue-400 text-blue-500 px-0.75'>
                                                {sq}
                                            </button>
                                        )
                                    })
                                }
                            </div>
                            <div style={chatFooterCls}>
                                <div
                                    style={{ backgroundColor: inputBg }}
                                    className='w-full flex items-center justify-between border rounded-xl p-1 px-1.5 border-gray-200 focus-within:border-blue-500'>
                                    <input type="text"
                                        placeholder={settings?.place_holder_text ? settings?.place_holder_text : 'Ask a question...'}
                                        className='border-none outline-none text-xs w-[90%]'
                                        style={inputStyle}
                                    />
                                    <button
                                        className='cursor-pointer text-blue-800'>
                                        {ButtonIcon ? <ButtonIcon /> : <IoSendSharp size={15} />}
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
                    {
                        settings?.launcher_button_icon ? (
                            <settings.launcher_button_icon style={launcherIconCls} />
                        ) : <BsChatLeft style={launcherIconCls} />
                    }

                </div>

            </div>

        </>
    )
}

export default ChatPreview;