import React, { useEffect, useRef, useState } from 'react';
import Cookies from 'js-cookie';
import { chatIcons, sendIcons } from '@/helper/chatIcons';
import { motion } from "motion/react"


import { BsChatLeft } from "react-icons/bs";
import { BsRobot } from "react-icons/bs";
import { FaCircle } from "react-icons/fa6";
import { MdClose } from "react-icons/md";
import { SiGooglegemini } from "react-icons/si";
import { IoSendSharp } from "react-icons/io5";
import { FaUser } from "react-icons/fa6";
import { IoSearchOutline } from "react-icons/io5";
import { useSelector } from 'react-redux';
import { isBase64 } from '@/helper/validators';
import { FaWhatsapp } from "react-icons/fa6";
import { MdCall } from "react-icons/md";
import { IoIosMail } from "react-icons/io";




const ChatPreview = ({ settings }) => {
    const token = Cookies.get('crawlid');
    const propertyId = window.localStorage.getItem('current-prop');
    const [chatOpen, setChatOpen] = useState(true);
    const [loading, setLoading] = useState(false);
    const chatBodyRef = useRef(null);
    const property = useSelector((state) => state.property.properties.find(
        (p) => p._id.toString() === propertyId.toString()
    ));

    const [initMessage, setInitMessage] = useState('')
    const [suggestQ, setSuggestQ] = useState([]);
    const [inputBg, setInputBg] = useState('transparent');
    const [ButtonIcon, setButtonIcon] = useState(null);
    const [LauncherIcon, setLauncherIcon] = useState(null);
    const [animateData, setAnimateData] = useState({})



    const [chatIconPreviewCls, setChatIconPreviewCls] = useState({
        position: 'absolute',
        right: '30px',
        bottom: '30px',
        zIndex: '9999',
        width: '40px',
        height: '40px',
        backgroundColor: '#0B1C30',
        borderRadius: '10px',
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
        width: "380px",
        height: "450px",
        borderRadius: "10px",
        border: "1px solid lightgray",
        backgroundColor: "#FAFBFF",
        position: "absolute",
        right: "15px",
        bottom: "50px",
        boxShadow: "3px 3px 3px lightgrey",
        overflow: "hidden",
        backgroundImage: ' url("/chat_bg.jpeg")',
        backgroundSize: 'cover',
        backgroundRepeat: 'no - repeat'
    })

    const [launcherIconCls, setLauncherIconCls] = useState({
        color: 'white',
        fontSize: '20px',
    })

    const [chatHeaderCls, setChatHeaderCls] = useState({
        width: "100%",
        padding: "15px",
        backgroundColor: "#0B1C30",
        borderTopLeftRadius: "7px",
        borderTopRightRadius: "7px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        // fontSize: '13px',
        color: 'white'
    })

    const [chatBody, setChatBody] = useState({
        padding: "15px",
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
        padding: "10px",
        borderRadius: '25px',
        borderTopLeftRadius: '0px',
        border: "1px solid rgba(211, 211, 211, 0.5)",
        fontSize: "12px",
        textWrap: 'wrap',
        backgroundColor: 'white',
        color: 'black'
    })

    const [userChatContent, setUserChatContent] = useState({
        maxWidth: "90%",
        padding: "10px",
        borderRadius: '25px',
        borderTopRightRadius: '0px',
        border: "1px solid rgba(211, 211, 211, 0.5)",
        fontSize: "12px",
        textWrap: 'wrap',
        backgroundColor: 'white',
        color: 'black'
    })


    const chatFooterCls = {
        position: "absolute",
        bottom: 0,
        right: 0,
        width: "100%",
        padding: "12px",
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
                        iconStyle.top = `${Number(offset01)}px`;
                        iconStyle.left = `${offset02}px`;
                        break;

                    case "top-right":
                        iconStyle.top = `${Number(offset01)}px`;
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
                        iconStyle.width = `${60}px`;
                        iconStyle.height = `${60}px`;
                        break;
                    case 'medium':
                        iconStyle.width = `${40}px`;
                        iconStyle.height = `${40}px`;
                        break;
                    case 'small':
                        iconStyle.width = `${30}px`;
                        iconStyle.height = `${30}px`;
                        break;
                    default:
                        iconStyle.width = `${40}px`;
                        iconStyle.height = `${40}px`;
                        break;
                }

            }

            if (settings?.launcher_button_shadow) {
                iconStyle.boxShadow = '5px 8px 15px rgb(53, 52, 52)';
            }
            if (!settings?.launcher_button_shadow) {
                iconStyle.boxShadow = 'none';
            }

            if (settings?.launcher_border_radius) {
                iconStyle.borderRadius = `${settings?.launcher_border_radius}px`;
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

            if (settings?.window_width) {
                mainStyle.width = `${settings.window_width}px`
            }

            if (settings?.window_height) {
                mainStyle.height = `${settings.window_height}px`
            }

            if (settings?.show_window_shadow) {
                mainStyle.boxShadow = `3px 3px 3px lightgrey`
            }
            if (!settings?.show_window_shadow) {
                mainStyle.boxShadow = `none`
            }

            if (settings?.show_window_bg_img) {
                mainStyle.backgroundImage = 'url("/chat_bg.jpeg")'
            }
            if (!settings?.show_window_bg_img) {
                mainStyle.backgroundImage = 'none'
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
                        iconStyle.fontSize = '40px'
                        break;
                    case 'medium':
                        iconStyle.fontSize = '25px'
                        break;
                    case 'small':
                        iconStyle.fontSize = '20px'
                        break;
                    default:
                        iconStyle.fontSize = '25px'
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

        if (settings?.launcher_button_icon) {
            const icon = chatIcons.find(i => i.value === settings.launcher_button_icon);
            setLauncherIcon(() => icon.icon)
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


        if (settings?.window_animation) {
            switch (settings.window_animation) {
                case 'fade':
                    setAnimateData({
                        initial: { opacity: 0 },
                        animate: { opacity: 1 },
                        transition: { duration: 0.6 }
                    })
                    break;

                case 'slide':
                    setAnimateData({
                        initial: { x: -50, opacity: 0 },
                        animate: { x: 0, opacity: 1 },
                        transition: {
                            duration: 0.2,
                            ease: "easeOut",
                        }
                    })
                    break;

                case 'bounce':
                    setAnimateData({
                        initial: { scale: 0.8, y: -20, opacity: 0 },
                        animate: { scale: 1, y: 0, opacity: 1 },
                        transition: {
                            type: "spring",
                            stiffness: 350,
                            damping: 8,
                        }
                    })
                    break;

                case 'none':
                    setAnimateData({
                        initial: { scale: 0.8, y: -20, opacity: 0 },
                        animate: { scale: 1, y: 0, opacity: 1 },
                        transition: {
                            type: "spring",
                            stiffness: 350,
                            damping: 8,
                        }
                    })
                    break;
                default:
                    setAnimateData({})
                    break;
            }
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
                        <p>{property?.website_url}</p>
                    </div>
                </div>


                {/* Chat Preview */}
                <div
                    className='chat__preview__body'>
                    {
                        chatOpen && (
                            <motion.div
                                initial={animateData.initial}
                                animate={animateData.animate}
                                transition={animateData.transition}
                                style={chatMainCls}
                            >
                                <div style={chatHeaderCls}>
                                    <div className='flex items-center gap-4'>
                                        <div className='w-7 h-7 rounded-md bg-[#004AC6] text-white grid place-items-center overflow-hidden'>
                                            {
                                                settings?.header_logo ? (
                                                    <img src={
                                                        isBase64(settings.header_logo) ?
                                                            settings.header_logo :
                                                            `${import.meta.env.VITE_API_URL}/public/${settings.header_logo}`
                                                    }
                                                    />
                                                ) : <BsRobot size={18} />
                                            }
                                        </div>
                                        <div>
                                            <h1>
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
                                    <div className='flex items-center gap-2 contact__btns'>
                                        {
                                            settings.whatsapp_number && (
                                                <a
                                                    href={`https://wa.me/${settings.whatsapp_number}`}
                                                    target='_blank'
                                                    style={{
                                                        "backgroundColor": settings.contact_icon_bg || "green",
                                                        "color": settings.contact_icon_fg || "white"
                                                    }}
                                                >
                                                    <FaWhatsapp />
                                                </a>
                                            )
                                        }
                                        {
                                            settings.phone_number && (
                                                <a
                                                    href={`tel:${settings.phone_number}`}
                                                    style={{
                                                        "backgroundColor": settings.contact_icon_bg || "green",
                                                        "color": settings.contact_icon_fg || "white"
                                                    }}
                                                >
                                                    <MdCall />
                                                </a>
                                            )
                                        }
                                        {
                                            settings.email && (
                                                <a
                                                    href={`mailto:${settings.email}`}
                                                    style={{
                                                        "backgroundColor": settings.contact_icon_bg || "green",
                                                        "color": settings.contact_icon_fg || "white"
                                                    }}
                                                >
                                                    <IoIosMail />
                                                </a>
                                            )
                                        }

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


                                <div className='w-full flex items-center justify-end gap-1 flex-wrap absolute bottom-16 right-1 text-[12px]'>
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
                                        className='w-full flex items-center justify-between border rounded-xl p-2 border-gray-200 focus-within:border-blue-500'>
                                        <input type="text"
                                            placeholder={settings?.place_holder_text ? settings?.place_holder_text : 'Ask a question...'}
                                            className='border-none outline-none text-xs w-[90%]'
                                        />
                                        <button
                                            className='cursor-pointer text-blue-800'>
                                            {ButtonIcon ? <ButtonIcon /> : <IoSendSharp size={15} />}
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        )
                    }
                    <div
                        style={chatIconPreviewCls}
                        className={`chat__icon ${chatOpen && 'active'}`}
                        onClick={() => setChatOpen(!chatOpen)}
                    >
                        {
                            LauncherIcon ? (
                                <LauncherIcon
                                    className={` ${chatOpen && 'active'}`}
                                    style={launcherIconCls}
                                />
                            ) : <BsChatLeft
                                className={` ${chatOpen && 'active'}`}
                                style={launcherIconCls}
                            />
                        }
                    </div>
                </div>

            </div>
        </>
    )
}

export default ChatPreview;