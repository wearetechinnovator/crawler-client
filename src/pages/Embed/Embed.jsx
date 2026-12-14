import React, { useState } from 'react';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import { TiKey } from "react-icons/ti";
import { MdConnectWithoutContact, MdContentCopy } from "react-icons/md";
import { FaCheck, FaPlay, FaStop } from "react-icons/fa6";
import useToast from '../../hooks/useToast';
import Cookies from 'js-cookie';
import Toast from '../../components/Toast';
import { useSelector } from 'react-redux';
import { useEffect } from 'react';
import Loading from '../../components/Loading'

import { ImEmbed } from "react-icons/im";
import { IoSettingsOutline } from "react-icons/io5";
import { LuPalette } from "react-icons/lu";
import { BsStars } from "react-icons/bs";
import { IoChatbubbleEllipsesOutline } from "react-icons/io5";
import { RiChatNewFill } from "react-icons/ri";
import { IoIosDocument } from "react-icons/io";
import { IoIosRocket } from "react-icons/io";
import ChatPreview from '@/components/ChatPreview';
import ButtonGroup from '@/components/ButtonGroup';
import { RxValueNone } from "react-icons/rx";
import { GiStripedSun } from "react-icons/gi";
import { GoArrowRight } from "react-icons/go";
import { TbBounceLeft } from "react-icons/tb";
import MySwitch from '@/components/MySwitch';
import { CirclePicker } from "react-color";
import MyPicker from '@/components/MyPicker';
import { RiDeleteBinLine } from "react-icons/ri";
import { MdOutlineDragIndicator } from "react-icons/md";


import { TbBoxAlignBottomRight } from "react-icons/tb";
import { TbBoxAlignBottomLeft } from "react-icons/tb";
import { TbBoxAlignTopLeft } from "react-icons/tb";
import { TbBoxAlignTopRight } from "react-icons/tb";
import { HiSpeakerWave } from "react-icons/hi2";


import { chatIcons, sendIcons } from '@/helper/chatIcons';
import { isBase64 } from '@/helper/validators';
import { rotateKey } from '@/api/property';
import { updateSetting } from '@/api/widget';



const FONTFAMILY = [
    "Inter", "Roboto", "Poppins", "Manrope", "DM Sans",
    "Open Sans", "Nunito", "Work Sans", "Figtree",
];
const FONTSIZE = ['12', '14', '16', '20'];
const LINEHEIGHT = ['1', '1.5', '2'];
const TABS = [
    {
        key: "general",
        name: "General",
        icon: IoSettingsOutline
    },
    {
        key: "launcher",
        name: "Launcher",
        icon: BsStars
    },
    {
        key: "startup-screen",
        name: "Startup Screen",
        icon: RiChatNewFill
    },
    {
        key: "chat-window",
        name: "Chat Window",
        icon: IoChatbubbleEllipsesOutline
    },
    {
        key: "contact-info",
        name: "Setup Contact",
        icon: MdConnectWithoutContact
    },
    // {
    //     key: "speak",
    //     name: "Speak Setting",
    //     icon: HiSpeakerWave
    // }
]
const bar = [10, 13, 6, 19, 10, 3, 25, 11, 27, 15, 10, 13, 6, 19, 10, 3, 25, 11, 27, 15,
    10, 13, 6, 19, 10, 3, 25, 11, 27, 15, 10, 13, 6, 19, 10, 3, 25, 11, 27, 15,
    25, 11, 27, 15, 10, 13, 10, 13, 6, 19, 10, 3, 25, 11, 27, 15, 10, 13, 6, 19, 10,
    6, 19, 10, 27, 15, 10
]
const Embed = () => {
    const token = Cookies.get("crawlid");
    const { toast, showToast, hideToast } = useToast();
    const [loading, setLoading] = useState(false);
    const [keyCopy, setKeyCopy] = useState(false);
    const [copied3, setCopied3] = useState(false);
    const propertyId = useSelector(state => state.property.currentPropertyId);
    const [publicKey, setPublicKey] = useState(null);
    const property = useSelector((state) => state.property.properties.find(
        (p) => p._id.toString() === String(propertyId)
    ));
    const jsSnippet = `<script src="${import.meta.env.VITE_WIDGET_DOMAIN}/widget.js" data-key="${publicKey}"></script>`;
    const [activeTab, setActiveTab] = useState('launcher');


    const [widgetSettings, setWidgetSettings] = useState({
        launcher_button_color: '', launcher_button_icon: '', launcher_button_position: 'bottom-right',
        launcher_button_offset: [20, 20], launcher_button_size: '', launcher_button_shadow: true,
        launcher_icon_color: '', launcher_border_radius: 10,

        initial_message: "Hello, i'm Quanto Bot", suggested_questions: [],

        message_font_size: null, message_font_family: '', message_line_height: '',
        place_holder_text: 'Ask a question', send_button_icon: '', input_area_bg: '', header_logo: '',
        bot_name: '', subtitle: '', online_status: true, minimize_button: true, close_button: true, header_bg: '',
        header_text_bg: '', window_width: 380, window_height: 450, bot_bubble_bg: '', bot_bubble_text: '',
        user_bubble_bg: '', user_bubble_text: '', bubble_radius: 25, bubble_spacing: 15, remove_logo: null,
        window_animation: '', show_window_shadow: true, show_window_bg_img: false,

        whatsapp_number: '', phone_number: '', email: '', contact_icon_bg: '', contact_icon_fg: '',

        speak_volume: 1, speak_pitch: 1, speak_rate: 1
    })
    const [dragIndex, setDragIndex] = useState(null);
    const [isPaly, setIsPlay] = useState(false); // Speaking test check;
    const [sampleText, setSampleText] = useState("Customize your chatbot widget and embed it on your website")





    // Get Settings;
    useEffect(() => {
        if (!propertyId) return;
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
                if (req.ok && res.data) {
                    setWidgetSettings(previous => ({ ...previous, ...res.data, remove_logo: false }))
                }

            } catch (err) {
                return showToast({ message: "Something went wrong", type: 'error' });
            } finally {
                setLoading(false)
            }
        })()
    }, [propertyId, token, showToast])


    useEffect(() => {
        if (!property) return;

        setPublicKey(property.public_key)
    }, [property])


    const handleCopy = (text, setCopiedState) => {
        navigator.clipboard.writeText(text);
        setCopiedState(true);
        setTimeout(() => setCopiedState(false), 2000);
    };


    const rotateApiKey = async () => {
        try {
            setLoading(true);
            const { res, status } = await rotateKey(propertyId);
            if (status !== 200) {
                showToast({ message: res.err, type: 'error' });
                return
            }

            setPublicKey(res.key)
            return showToast({ message: res.msg, type: 'success' });

        } catch (error) {
            return showToast({ message: 'Something went wrong', type: 'error' });
        } finally {
            setLoading(false);
        }
    }

    const handleDrop = (dropIndex) => {
        if (dragIndex === null || dragIndex === dropIndex) return;

        const newPayload = [...widgetSettings.suggested_questions];
        const draggedItem = newPayload.splice(dragIndex, 1)[0];
        newPayload.splice(dropIndex, 0, draggedItem);

        setWidgetSettings((prev) => ({
            ...prev,
            suggested_questions: newPayload
        }));

        setDragIndex(null);
    };


    const pickImage = () => {
        const fileElement = document.createElement("input")
        fileElement.type = "file"
        fileElement.accept = "image/png,image/jpeg,image/webp"

        fileElement.addEventListener('change', (e) => {
            const file = e.target.files[0]
            if (!file) return

            const reader = new FileReader()
            reader.onload = () => {
                setWidgetSettings({
                    ...widgetSettings,
                    remove_logo: false, header_logo: reader.result
                })
            }
            reader.readAsDataURL(file)
        })

        fileElement.click()
    }


    const updateWidgetSetting = async () => {
        try {
            const { res, status } = await updateSetting(propertyId, widgetSettings);
            if (status !== 200 || res.err) {
                showToast({ message: res.err, type: 'error' });
                return;
            }

            setWidgetSettings(prev => ({ ...prev, header_logo: res.header_logo, remove_logo: false }));
            return showToast({ message: res.msg, type: 'success' });
        } catch (err) {
            return showToast({ message: "Something went wrong", type: 'error' });
        }
    }


    const resetDefault = async () => {
        const resetData = {
            launcher_button_color: '', launcher_button_icon: '', launcher_button_position: 'bottom-right',
            launcher_button_offset: [20, 20], launcher_button_size: '', launcher_button_shadow: true,
            launcher_icon_color: '', launcher_border_radius: 10,

            initial_message: "Hello, i'm CrawlBot Ai", suggested_questions: [''],

            message_font_size: null, message_font_family: '', message_line_height: '',
            place_holder_text: 'Ask a question', send_button_icon: '', input_area_bg: '', header_logo: '', bot_name: '',
            subtitle: '', online_status: true, minimize_button: true, close_button: true, header_bg: '',
            header_text_bg: '', window_width: 380, window_height: 450, bot_bubble_bg: '', bot_bubble_text: '',
            user_bubble_bg: '', user_bubble_text: '', bubble_radius: 25, bubble_spacing: 15, remove_logo: true,
            window_animation: '', show_window_shadow: true, show_window_bg_img: false,

            whatsapp_number: '', phone_number: '', email: '',

            speak_volume: 1, speak_pitch: 1, speak_rate: 1
        }

        try {
            const { res, status } = await updateSetting(propertyId, resetData);
            if (status !== 200 || res.err) {
                showToast({ message: res.err, type: 'error' });
                return;
            }
            window.location.reload();

        } catch (err) {
            return showToast({ message: "Something went wrong", type: 'error' });
        }
    }

    const speak = (text) => {
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);

        utterance.lang = "en-IN";
        utterance.rate = widgetSettings.speak_rate;
        utterance.pitch = widgetSettings.speak_pitch;
        utterance.volume = widgetSettings.speak_volume;

        utterance.onstart = () => {
            setIsPlay(true);
        };

        utterance.onend = () => {
            setIsPlay(false);
        };

        utterance.onerror = (event) => {
            setIsPlay(false);
            console.log("error:", event.error);
        };

        window.speechSynthesis.speak(utterance);
    }

    return (
        <>
            <div className="h-screen w-full bg-background text-on-background flex fixed">
                <Sidebar activeTab={'embed'} />
                <div className="content__body">
                    <Navbar />
                    <main>
                        <section className='w-full'>
                            <div>
                                <div className='flex items-center gap-2'>
                                    <h1 className="text-xl font-bold text-on-surface tracking-tight font-sans">
                                        Embed & Widget
                                    </h1>
                                    <div className=' w-6.5 h-6.5 bg-blue-50 p-1 flex items-center justify-center rounded'>
                                        <ImEmbed className='text-blue-500' size={20} />
                                    </div>
                                </div>
                                <p className='text-xs text-gray-500 mt-1.5'>
                                    Customize your chatbot widget and embed it on your website
                                </p>
                            </div>
                        </section>

                        {/* Tabs */}
                        <section className='mt-5'>
                            <div className='w-full flex items-center gap-6 border-b border-gray-300 pb-3'>
                                {
                                    TABS.map((t, _) => {
                                        return (
                                            <div
                                                key={t.key}
                                                onClick={() => setActiveTab(t.key)}
                                                className={`embed__tab ${activeTab === t.key && 'active'}`}
                                            >
                                                <t.icon />
                                                <p>{t.name}</p>
                                            </div>
                                        )
                                    })
                                }
                            </div>
                        </section>

                        {/* Tab Wise Component Section */}
                        <section className=''>
                            {
                                activeTab === "general" && (
                                    <>
                                        <div className='w-full flex flex-col md:flex-row items-start gap-5'>
                                            <div className='w-full md:w-[50%]'>
                                                {/* Api Key */}
                                                <section className='w-full'>
                                                    <div className='content__card'>
                                                        <div className='w-full flex justify-between items-center'>
                                                            <h2 className='font-semibold'>Public Key</h2>
                                                            <button
                                                                onClick={rotateApiKey}
                                                                className='border-blue-500 border rounded text-blue-500 px-2 py-1 text-xs font-bold cursor-pointer'>
                                                                {loading ? <Loading /> : <TiKey className='inline mb-1' size={20} />}
                                                                Rotate API Key
                                                            </button>
                                                        </div>
                                                        <div
                                                            className='w-full relative mt-2 border border-blue-100 bg-gray-100 p-2 py-1.5 text-sm text-gray-500 rounded'>
                                                            {publicKey}
                                                            <div
                                                                onClick={() => handleCopy(publicKey, setKeyCopy)}
                                                                className='absolute right-1 top-0 p-1 px-1.5 cursor-pointer'>
                                                                {keyCopy ? <FaCheck className='inline' /> : <MdContentCopy className='inline' />}
                                                                <span className='text-[11px] ml-1 text-gray-600 font-semibold'>
                                                                    {keyCopy ? 'Copied' : 'Copy'}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </section>

                                                {/* Embed and Script */}
                                                <div className="content__card">
                                                    <div>
                                                        <h2 className='font-semibold'>Embed Script</h2>
                                                        <p className='text-[11px] text-gray-400 max-w-87.5'>
                                                            Copy and paste this script into your website's source code before the closing body tag
                                                        </p>
                                                    </div>

                                                    <div className='flex justify-end my-1'>
                                                        <button
                                                            onClick={() => handleCopy(jsSnippet, setCopied3)}
                                                            className="bg-blue-600 rounded py-1.5 px-1.5 text-white cursor-pointer text-xs"
                                                        >
                                                            {
                                                                copied3 ? (
                                                                    <>
                                                                        <FaCheck className='inline' />
                                                                        <span className='text-[11px] ml-1 font-semibold'>Copied</span>
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <MdContentCopy className='inline' />
                                                                        <span className='text-[11px] ml-1 font-semibold'>Copy</span>
                                                                    </>
                                                                )
                                                            }
                                                        </button>
                                                    </div>

                                                    <div className="border border-blue-100 rounded-lg p-4 font-mono text-[12px] text-emerald-400 leading-relaxed select-all overflow-x-auto whitespace-pre">
                                                        {jsSnippet}
                                                    </div>
                                                </div>

                                                {/* How to install */}
                                                <div className="content__card">
                                                    <div>
                                                        <h2 className='font-semibold'>How to install</h2>
                                                    </div>
                                                    <div className='w-full flex justify-between mt-3'>
                                                        <div className='w-full border-r border-gray-300'>
                                                            <div className=' w-6.5 h-6.5 bg-blue-50 p-1 flex items-center justify-center rounded'>
                                                                <ImEmbed className='text-blue-500' size={20} />
                                                            </div>
                                                            <h2 className='text-xs font-semibold my-1.5'>Copy the script</h2>
                                                            <p className='text-[11px] text-gray-500'>Click the copy button above</p>
                                                        </div>

                                                        <div className='w-full border-r border-gray-300 pl-3'>
                                                            <div className=' w-6.5 h-6.5 bg-blue-50 p-1 flex items-center justify-center rounded'>
                                                                <IoIosDocument className='text-blue-500' size={20} />
                                                            </div>
                                                            <h2 className='text-xs font-semibold my-1.5'>
                                                                Paste beore {'</body>'}
                                                            </h2>
                                                            <p className='text-[11px] text-gray-500'>
                                                                Add the script just before the closing body tag
                                                            </p>
                                                        </div>

                                                        <div className='w-full pl-3'>
                                                            <div className=' w-6.5 h-6.5 bg-blue-50 p-1 flex items-center justify-center rounded'>
                                                                <IoIosRocket className='text-blue-500' size={20} />
                                                            </div>
                                                            <h2 className='text-xs font-semibold my-1.5'>
                                                                Publish your website
                                                            </h2>
                                                            <p className='text-[11px] text-gray-500'>
                                                                That's it Your chatbot will be live.
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>

                                            </div>
                                            <ChatPreview settings={widgetSettings} />
                                        </div>
                                    </>
                                )
                            }

                            {
                                activeTab === "launcher" && (
                                    <>
                                        <div className='w-full flex flex-col md:flex-row items-start gap-1 md:gap-5'>
                                            <div className='w-full md:min-w-[50%]'>
                                                <div className="content__card">
                                                    <div>
                                                        <h2 className='font-semibold'>Launcher</h2>
                                                        <p className='text-[11px] text-gray-400 max-w-87.5'>
                                                            Customize your launcher button
                                                        </p>
                                                    </div>

                                                    <div className='w-full mt-4'>
                                                        <p className='font-semibold text-xs'>Button Style</p>
                                                        <p className='text-[11px] text-gray-400'>
                                                            Choose entrance animation for the widget
                                                        </p>
                                                        <div className='w-full flex items-center'>
                                                            <CirclePicker
                                                                className='mt-1'
                                                                colors={['darkblue', 'hotpink', 'lightgreen', 'orange', 'black']}
                                                                onChange={(c) => {
                                                                    setWidgetSettings({
                                                                        ...widgetSettings,
                                                                        launcher_button_color: c.hex
                                                                    })
                                                                }}
                                                            />
                                                            <MyPicker
                                                                id='buttonStyle'
                                                                value={widgetSettings.launcher_button_color}
                                                                onChange={(c) => {
                                                                    setWidgetSettings({
                                                                        ...widgetSettings,
                                                                        launcher_button_color: c
                                                                    })
                                                                }}
                                                            />
                                                        </div>
                                                    </div>

                                                    <div className="w-full mt-4">
                                                        <p className='font-semibold text-xs'>Icons</p>
                                                        <ButtonGroup
                                                            className={'text-xl mt-1'}
                                                            data={chatIcons.map(c => ({ label: "", value: c.value, icon: c.icon }))}
                                                            value={widgetSettings.launcher_button_icon}
                                                            onChange={(v) => {
                                                                setWidgetSettings({
                                                                    ...widgetSettings,
                                                                    launcher_button_icon: v
                                                                })
                                                            }}
                                                        />
                                                    </div>

                                                    <div className='w-full mt-4'>
                                                        <p className='font-semibold text-xs'>Button Icon Style</p>
                                                        <p className='text-[11px] text-gray-400'>
                                                            Choose launcher button icon color
                                                        </p>
                                                        <div className='w-full flex items-center'>
                                                            <CirclePicker
                                                                className='mt-1'
                                                                colors={['darkblue', 'hotpink', 'lightgreen', 'orange', 'black']}
                                                                onChange={(c) => {
                                                                    setWidgetSettings({
                                                                        ...widgetSettings,
                                                                        launcher_icon_color: c.hex
                                                                    })
                                                                }}
                                                            />
                                                            <MyPicker
                                                                id='buttonIconStyle'
                                                                value={widgetSettings.launcher_icon_color}
                                                                onChange={(c) => {
                                                                    setWidgetSettings({
                                                                        ...widgetSettings,
                                                                        launcher_icon_color: c
                                                                    })
                                                                }}
                                                            />
                                                        </div>
                                                    </div>

                                                    <div className="w-full mt-4">
                                                        <p className='font-semibold text-xs'>Position</p>
                                                        <ButtonGroup
                                                            className={'text-xs mt-1'}
                                                            data={[
                                                                { label: 'Bottom Right', value: "bottom-right", icon: TbBoxAlignBottomRight },
                                                                { label: 'Bottom Left', value: "bottom-left", icon: TbBoxAlignBottomLeft },
                                                                { label: 'Top Right', value: "top-right", icon: TbBoxAlignTopRight },
                                                                { label: 'Top Left', value: "top-left", icon: TbBoxAlignTopLeft }
                                                            ]}
                                                            value={widgetSettings.launcher_button_position}
                                                            onChange={(v) => {
                                                                setWidgetSettings({
                                                                    ...widgetSettings,
                                                                    launcher_button_position: v
                                                                })
                                                            }}
                                                        />
                                                    </div>

                                                    <div className='w-full mt-4 text-xs'>
                                                        <p className='font-semibold '>Offset</p>
                                                        <p className='text-[11px] text-gray-400'>
                                                            Apply offset in pixel value
                                                        </p>
                                                        <div className='w-full flex items-center mt-1 gap-6'>
                                                            <div className='w-full flex items-center justify-between'>
                                                                <p className='capitalize'>
                                                                    {widgetSettings?.launcher_button_position?.split("-")[0]}
                                                                </p>
                                                                <input
                                                                    type="number"
                                                                    className='border outline-none rounded max-w-10 p-1'
                                                                    value={widgetSettings?.launcher_button_offset && widgetSettings?.launcher_button_offset[0]}
                                                                    onChange={(e) => {
                                                                        const value = e.target.value;
                                                                        const offset = [...widgetSettings.launcher_button_offset];
                                                                        offset[0] = value;

                                                                        setWidgetSettings(prev => ({
                                                                            ...prev,
                                                                            launcher_button_offset: offset
                                                                        }));
                                                                    }}
                                                                />
                                                            </div>
                                                            <div className='w-full flex items-center justify-between'>
                                                                <p className='capitalize'>
                                                                    {widgetSettings.launcher_button_position?.split("-")[1]}
                                                                </p>
                                                                <input
                                                                    type="number"
                                                                    className='border outline-none rounded max-w-10 p-1'
                                                                    value={widgetSettings.launcher_button_offset && widgetSettings.launcher_button_offset[1]}
                                                                    onChange={(e) => {
                                                                        const value = e.target.value;
                                                                        const offset = [...widgetSettings.launcher_button_offset];
                                                                        offset[1] = value;

                                                                        setWidgetSettings(prev => ({
                                                                            ...prev,
                                                                            launcher_button_offset: offset
                                                                        }));
                                                                    }}
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>


                                                    <div className='w-full mt-4 flex items-center justify-between gap-6'>
                                                        <div className='w-[50%] flex items-center justify-between border rounded p-3'>
                                                            <div>
                                                                <p className='text-xs font-semibold'>Button Shadow</p>
                                                                <p className='text-[11px] text-gray-400'>Show shadow around button</p>
                                                            </div>
                                                            <MySwitch
                                                                value={widgetSettings.launcher_button_shadow}
                                                                onChange={(v) => {
                                                                    setWidgetSettings({
                                                                        ...widgetSettings,
                                                                        launcher_button_shadow: v
                                                                    })
                                                                }}
                                                            />
                                                        </div>

                                                        <div className='w-[50%]'>
                                                            <p className='embed__intput__label'>Border Radius</p>
                                                            <div className='w-full flex items-center gap-4'>
                                                                <input
                                                                    type="range"
                                                                    className='custom-range'
                                                                    value={widgetSettings.launcher_border_radius}
                                                                    onChange={(e) => {
                                                                        setWidgetSettings({
                                                                            ...widgetSettings,
                                                                            launcher_border_radius: e.target.value
                                                                        })
                                                                    }}
                                                                />
                                                                <input type="text"
                                                                    disabled
                                                                    className='border max-w-10 rounded text-xs p-1.5'
                                                                    value={`${widgetSettings.launcher_border_radius}px`}
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>


                                                    <div className="w-full mt-4 text-xs">
                                                        <p className='font-semibold'>Button Size</p>
                                                        <ButtonGroup
                                                            className={'mt-1'}
                                                            data={[
                                                                { label: 'Small', value: 'small' },
                                                                { label: 'Medium', value: 'medium' },
                                                                { label: 'Large', value: 'large' }
                                                            ]}
                                                            value={widgetSettings.launcher_button_size}
                                                            onChange={(v) => {
                                                                setWidgetSettings({
                                                                    ...widgetSettings,
                                                                    launcher_button_size: v
                                                                })
                                                            }}
                                                        />
                                                    </div>

                                                </div>
                                            </div>
                                            <ChatPreview settings={widgetSettings} />
                                        </div>
                                    </>
                                )
                            }

                            {
                                activeTab === "startup-screen" && (
                                    <>
                                        <div className='w-full flex flex-col md:flex-row items-start gap-5'>
                                            <div className='w-full md:min-w-[50%]'>
                                                <div className="content__card">
                                                    <div>
                                                        <h2 className='font-semibold'>Startup Screen</h2>
                                                        <p className='text-[11px] text-gray-400 max-w-87.5'>
                                                            Customize your startup screen
                                                        </p>
                                                    </div>

                                                    <div className='w-full text-xs mt-4'>
                                                        <p className='font-semibold'>Initial Message</p>
                                                        <textarea
                                                            rows={4}
                                                            className='border rounded outline-none w-full mt-1 p-2'
                                                            onChange={(e) => {
                                                                setWidgetSettings({
                                                                    ...widgetSettings,
                                                                    initial_message: e.target.value
                                                                })
                                                            }}
                                                        >{widgetSettings.initial_message}</textarea>
                                                        <p className='text-end text-[10px] text-gray-400'>10/500</p>
                                                    </div>

                                                    <div className='w-full text-xs mt-4'>
                                                        <p className='font-semibold'>Suggested Questions</p>
                                                        {
                                                            widgetSettings.suggested_questions.map((q, index) => {
                                                                return (
                                                                    <div className='w-full flex items-center gap-2 mt-2'
                                                                        key={index}
                                                                        draggable
                                                                        onDragStart={() => setDragIndex(index)}
                                                                        onDragOver={(e) => e.preventDefault()}
                                                                        onDrop={() => handleDrop(index)}
                                                                        onDragEnd={() => setDragIndex(null)}
                                                                    >
                                                                        <button
                                                                            className='border rounded p-1.5 cursor-grab active:cursor-grabbing'
                                                                            onClick={() => { }}
                                                                        >
                                                                            <MdOutlineDragIndicator size={18} />
                                                                        </button>
                                                                        <input
                                                                            type="text"
                                                                            className='outline-none border rounded p-1.5 w-full'
                                                                            value={q}
                                                                            onChange={(e) => {
                                                                                const allQ = [...widgetSettings.suggested_questions];
                                                                                allQ[index] = e.target.value;

                                                                                setWidgetSettings({
                                                                                    ...widgetSettings,
                                                                                    suggested_questions: allQ
                                                                                })
                                                                            }}

                                                                        />
                                                                        <button
                                                                            className='border rounded p-1.5 cursor-pointer'
                                                                            onClick={() => {
                                                                                setWidgetSettings(pv => {
                                                                                    return {
                                                                                        ...pv,
                                                                                        suggested_questions: pv.suggested_questions.filter((_, i) => index !== i)
                                                                                    }
                                                                                })
                                                                            }}
                                                                        >
                                                                            <RiDeleteBinLine size={18} />
                                                                        </button>
                                                                    </div>
                                                                )
                                                            })
                                                        }
                                                        <button
                                                            className='cursor-pointer shadow  mt-3 w-full border border-blue-400 rounded p-1.5 text-blue-500 font-semibold'
                                                            onClick={() => {
                                                                setWidgetSettings({
                                                                    ...widgetSettings,
                                                                    suggested_questions: [...widgetSettings.suggested_questions, '']
                                                                })

                                                            }}
                                                        >
                                                            + Add Questions
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                            <ChatPreview settings={widgetSettings} />
                                        </div>
                                    </>
                                )
                            }

                            {
                                activeTab === "chat-window" && (
                                    <div className='w-full flex flex-col md:flex-row items-start gap-5'>
                                        <div className='w-full md:min-w-[60%] flex flex-col md:flex-row items-start gap-2'>
                                            <div className="w-full md:min-w-[60%] content__card">
                                                <div>
                                                    <h2 className='font-semibold'>Chat Window Settings</h2>
                                                    <p className='text-[11px] text-gray-400 max-w-87.5'>
                                                        Customize your chat window
                                                    </p>
                                                </div>

                                                <p className='mt-3 font-semibold text-sm'>Header</p>
                                                <div className='w-full flex items-start gap-4 mt-3'>
                                                    <div className='w-full'>
                                                        <p className='embed__intput__label'>Bot Avatar/Logo</p>
                                                        <div className='w-full gap-2 flex text-xs mt-1'>
                                                            <div className='min-w-13 min-h-13 max-w-13 max-h-13 overflow-hidden border rounded border-blue-400 bg-blue-50'>
                                                                {
                                                                    widgetSettings.header_logo && (
                                                                        <img src={
                                                                            isBase64(widgetSettings.header_logo) ?
                                                                                widgetSettings.header_logo :
                                                                                `${import.meta.env.VITE_API_URL}/public/${widgetSettings.header_logo}`
                                                                        }
                                                                        />
                                                                    )
                                                                }
                                                            </div>
                                                            <div>
                                                                <button
                                                                    onClick={pickImage}
                                                                    className='border w-15 rounded p-1 text-blue-400 cursor-pointer text-[11px]'>
                                                                    Change
                                                                </button>
                                                                <button
                                                                    onClick={() => {
                                                                        setWidgetSettings({
                                                                            ...widgetSettings,
                                                                            header_logo: '',
                                                                            remove_logo: true
                                                                        })
                                                                    }}
                                                                    className='border w-15 rounded p-1 mt-1 text-red-400 cursor-pointer text-[11px]'>
                                                                    Remove
                                                                </button>
                                                            </div>
                                                        </div>
                                                        <p className='text-[10px] text-gray-400'>
                                                            Recommended Size: 52x52px (PNG, JPG)
                                                        </p>

                                                        <div className='w-full mt-3'>
                                                            <p className='embed__intput__label'>Subtitle</p>
                                                            <input
                                                                type="text"
                                                                className='border outline-none rounded mt-1 text-xs p-1.5'
                                                                value={widgetSettings.subtitle}
                                                                onChange={(e) => {
                                                                    setWidgetSettings({
                                                                        ...widgetSettings,
                                                                        subtitle: e.target.value
                                                                    })
                                                                }}
                                                            />
                                                            <p className='text-end text-[10px] text-gray-400'>
                                                                27/50
                                                            </p>
                                                        </div>

                                                        <div className='w-full mt-3'>
                                                            <p className='embed__intput__label'>Header Background</p>
                                                            <div className='border rounded px-1 mt-1 flex items-center text-xs gap-4'>
                                                                <input
                                                                    type="color"
                                                                    value={widgetSettings.header_bg}
                                                                    onChange={(e) => {
                                                                        setWidgetSettings({
                                                                            ...widgetSettings,
                                                                            header_bg: e.target.value
                                                                        })
                                                                    }}
                                                                />
                                                                <span>{widgetSettings.header_bg}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className='w-full'>
                                                        <div className='w-full'>
                                                            <p className='embed__intput__label'>Bot Name</p>
                                                            <input
                                                                type="text"
                                                                className='border outline-none rounded mt-1 text-xs p-1.5'
                                                                value={widgetSettings.bot_name}
                                                                onChange={(e) => {
                                                                    setWidgetSettings({
                                                                        ...widgetSettings,
                                                                        bot_name: e.target.value
                                                                    })
                                                                }}
                                                            />
                                                            <p className='text-end text-[10px] text-gray-400'>
                                                                18/30
                                                            </p>
                                                        </div>

                                                        <div className='mt-5.5 w-full text-xs flex flex-col gap-3'>
                                                            <div className='w-full flex items-center justify-between'>
                                                                <p className='embed__intput__label'>Show online status</p>
                                                                <MySwitch
                                                                    size='md'
                                                                    value={widgetSettings.online_status}
                                                                    onChange={(v) => {
                                                                        setWidgetSettings({
                                                                            ...widgetSettings,
                                                                            online_status: v
                                                                        })
                                                                    }}
                                                                />
                                                            </div>
                                                            <div className='w-full flex items-center justify-between'>
                                                                <p className='embed__intput__label'>Show minimize button</p>
                                                                <MySwitch
                                                                    size='md'
                                                                    value={widgetSettings.minimize_button}
                                                                    onChange={(v) => {
                                                                        setWidgetSettings({
                                                                            ...widgetSettings,
                                                                            minimize_button: v
                                                                        })
                                                                    }}
                                                                />
                                                            </div>
                                                            <div className='w-full flex items-center justify-between'>
                                                                <p className='embed__intput__label'>Show close button</p>
                                                                <MySwitch
                                                                    size='md'
                                                                    value={widgetSettings.close_button}
                                                                    onChange={(v) => {
                                                                        setWidgetSettings({
                                                                            ...widgetSettings,
                                                                            close_button: v
                                                                        })
                                                                    }}
                                                                />
                                                            </div>
                                                        </div>

                                                        <div className='w-full mt-8'>
                                                            <p className='embed__intput__label'>Header Text Background</p>
                                                            <div className='border rounded px-1 mt-1 flex items-center text-xs gap-4'>
                                                                <input
                                                                    type="color"
                                                                    value={widgetSettings.header_text_bg}
                                                                    onChange={(e) => {
                                                                        setWidgetSettings({
                                                                            ...widgetSettings,
                                                                            header_text_bg: e.target.value
                                                                        })
                                                                    }}
                                                                />
                                                                <span>{widgetSettings.header_text_bg}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                                <hr className='mt-3' />
                                                <p className='mt-3 font-semibold text-sm'>Window Size</p>
                                                <p className='text-[10px] text-gray-400'>
                                                    Set the size of the chat window
                                                </p>

                                                <div className='w-full flex items-center gap-4 mt-3'>
                                                    <div>
                                                        <p className='embed__intput__label'>Width</p>
                                                        <div className='w-full flex items-center gap-4'>
                                                            <input
                                                                type="range"
                                                                className='custom-range'
                                                                min={300}
                                                                max={800}
                                                                value={widgetSettings.window_width}
                                                                onChange={(e) => {
                                                                    setWidgetSettings({
                                                                        ...widgetSettings,
                                                                        window_width: e.target.value
                                                                    })
                                                                }}
                                                            />
                                                            <input type="text"
                                                                disabled
                                                                className='border max-w-10 rounded text-xs p-1.5'
                                                                value={`${widgetSettings.window_width}px`}
                                                            />
                                                        </div>
                                                    </div>

                                                    <div>
                                                        <p className='embed__intput__label'>Height</p>
                                                        <div className='w-full flex items-center gap-4'>
                                                            <input
                                                                type="range"
                                                                className='custom-range'
                                                                min={400}
                                                                max={600}
                                                                value={widgetSettings.window_height}
                                                                onChange={(e) => {
                                                                    setWidgetSettings({
                                                                        ...widgetSettings,
                                                                        window_height: e.target.value
                                                                    })
                                                                }}
                                                            />
                                                            <input type="text"
                                                                disabled
                                                                className='border max-w-10 rounded text-xs p-1.5'
                                                                value={`${widgetSettings.window_height}px`}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>

                                                <hr className='mt-3' />
                                                <p className='mt-3 font-semibold text-sm'>Message Bubbles</p>
                                                <p className='text-[10px] text-gray-400'>
                                                    Customize the look of chat bubbles.
                                                </p>

                                                <div className='grid grid-cols-2 gap-4 mt-3'>
                                                    <div className='w-full'>
                                                        <p className='embed__intput__label'>Bot Bubble Color</p>
                                                        <div className='border rounded px-1 mt-1 flex items-center text-xs gap-4'>
                                                            <input
                                                                type="color"
                                                                value={widgetSettings.bot_bubble_bg}
                                                                onChange={(e) => {
                                                                    setWidgetSettings({
                                                                        ...widgetSettings,
                                                                        bot_bubble_bg: e.target.value
                                                                    })
                                                                }}
                                                            />
                                                            <span>{widgetSettings.bot_bubble_bg}</span>
                                                        </div>
                                                    </div>
                                                    <div className='w-full'>
                                                        <p className='embed__intput__label'>Bot Text Color</p>
                                                        <div className='border rounded px-1 mt-1 flex items-center text-xs gap-4'>
                                                            <input
                                                                type="color"
                                                                value={widgetSettings.bot_bubble_text}
                                                                onChange={(e) => {
                                                                    setWidgetSettings({
                                                                        ...widgetSettings,
                                                                        bot_bubble_text: e.target.value
                                                                    })
                                                                }}
                                                            />
                                                            <span>{widgetSettings.bot_bubble_text}</span>
                                                        </div>
                                                    </div>
                                                    <div className='w-full'>
                                                        <p className='embed__intput__label'>User Bubble Color</p>
                                                        <div className='border rounded px-1 mt-1 flex items-center text-xs gap-4'>
                                                            <input
                                                                type="color"
                                                                value={widgetSettings.user_bubble_bg}
                                                                onChange={(e) => {
                                                                    setWidgetSettings({
                                                                        ...widgetSettings,
                                                                        user_bubble_bg: e.target.value
                                                                    })
                                                                }}
                                                            />
                                                            <span>{widgetSettings.user_bubble_bg}</span>
                                                        </div>
                                                    </div>
                                                    <div className='w-full'>
                                                        <p className='embed__intput__label'>User Text Color</p>
                                                        <div className='border rounded px-1 mt-1 flex items-center text-xs gap-4'>
                                                            <input
                                                                type="color"
                                                                value={widgetSettings.user_bubble_text}
                                                                onChange={(e) => {
                                                                    setWidgetSettings({
                                                                        ...widgetSettings,
                                                                        user_bubble_text: e.target.value
                                                                    })
                                                                }}
                                                            />
                                                            <span>{widgetSettings.user_bubble_text}</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className='w-full flex items-center gap-4'>
                                                    <div className='mt-6'>
                                                        <p className='embed__intput__label'>Border Radius</p>
                                                        <div className='w-full flex items-center gap-1'>
                                                            <input
                                                                type="range"
                                                                className='custom-range'
                                                                value={widgetSettings.bubble_radius}
                                                                onChange={(e) => {
                                                                    console.log(e.target.value)
                                                                    setWidgetSettings({
                                                                        ...widgetSettings,
                                                                        bubble_radius: e.target.value
                                                                    })
                                                                }}
                                                            />
                                                            <input type="text"
                                                                disabled
                                                                className='border max-w-12 rounded text-xs p-1 text-center'
                                                                value={`${widgetSettings.bubble_radius}px`}
                                                            />
                                                        </div>
                                                    </div>
                                                    <div className='mt-6'>
                                                        <p className='embed__intput__label'>Bubble Spacing</p>
                                                        <div className='w-full flex items-center gap-1'>
                                                            <input
                                                                type="range"
                                                                className='custom-range'
                                                                min={5}
                                                                max={50}
                                                                value={widgetSettings.bubble_spacing}
                                                                onChange={(e) => {
                                                                    setWidgetSettings({
                                                                        ...widgetSettings,
                                                                        bubble_spacing: e.target.value
                                                                    })
                                                                }}
                                                            />
                                                            <input type="text"
                                                                disabled
                                                                className='border max-w-12 rounded text-xs p-1 text-center'
                                                                value={`${widgetSettings.bubble_spacing}px`}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>


                                            {/* TypoGraphy and Effects */}
                                            <div className='w-full md:min-w-[40%]'>
                                                <div className='content__card'>
                                                    <h2 className='font-semibold text-sm'>Typography</h2>
                                                    <div className='w-full mt-4 flex items-center gap-2'>
                                                        <div className='min-w-[50%]'>
                                                            <p className='embed__intput__label'>Font Family</p>
                                                            <select
                                                                className='w-full border rounded p-1.5 text-xs mt-1 outline-none'
                                                                value={widgetSettings.message_font_family}
                                                                onChange={(e) => {
                                                                    setWidgetSettings({
                                                                        ...widgetSettings,
                                                                        message_font_family: e.target.value
                                                                    })
                                                                }}
                                                            >
                                                                {
                                                                    FONTFAMILY.map(ff => (
                                                                        <option value={ff} className='capitalize'>{ff}</option>
                                                                    ))
                                                                }
                                                            </select>
                                                        </div>
                                                        <div className='min-w-[50%]'>
                                                            <p className='embed__intput__label'>Font Size</p>
                                                            <select
                                                                className='border rounded p-1.5 text-xs mt-1 w-full outline-none'
                                                                value={widgetSettings.message_font_size}
                                                                onChange={(e) => {
                                                                    setWidgetSettings({
                                                                        ...widgetSettings,
                                                                        message_font_size: e.target.value
                                                                    })
                                                                }}
                                                            >
                                                                {
                                                                    FONTSIZE.map(fs => (
                                                                        <option value={fs} className='capitalize'>{fs}</option>
                                                                    ))
                                                                }
                                                            </select>
                                                        </div>
                                                    </div>
                                                    <div className='w-[50%] mt-3'>
                                                        <p className='embed__intput__label'>Line Height</p>
                                                        <select
                                                            className='border rounded p-1.5 text-xs mt-1 w-full outline-none'
                                                            value={widgetSettings.message_line_height}
                                                            onChange={(e) => {
                                                                setWidgetSettings({
                                                                    ...widgetSettings,
                                                                    message_line_height: e.target.value
                                                                })
                                                            }}
                                                        >
                                                            {
                                                                LINEHEIGHT.map(fs => (
                                                                    <option value={fs} className='capitalize'>{fs}</option>
                                                                ))
                                                            }
                                                        </select>
                                                    </div>

                                                    <hr className='my-3' />

                                                    <h2 className='font-semibold text-sm'>Input Area</h2>
                                                    <div className='min-w-[50%] mt-3'>
                                                        <p className='embed__intput__label'>Placeholder Text</p>
                                                        <input
                                                            type="text"
                                                            className='p-1.5 border rounded outline-none mt-1 text-xs w-full'
                                                            value={widgetSettings.place_holder_text}
                                                            onChange={(e) => {
                                                                setWidgetSettings({
                                                                    ...widgetSettings,
                                                                    place_holder_text: e.target.value
                                                                })
                                                            }}
                                                        />
                                                        <p className='text-end text-gray-400 text-[9px]'>10/100</p>
                                                    </div>

                                                    <div className='min-w-[50%] '>
                                                        <p className='embed__intput__label'>Send Button Style</p>
                                                        <ButtonGroup
                                                            className={'mt-1'}
                                                            data={sendIcons.map(sc => ({ label: '', value: sc.value, icon: sc.icon }))}
                                                            value={widgetSettings.send_button_icon}
                                                            onChange={(v) => {
                                                                setWidgetSettings({
                                                                    ...widgetSettings,
                                                                    send_button_icon: v
                                                                })
                                                            }}
                                                        />
                                                    </div>

                                                    <div className='min-w-[50%] mt-3'>
                                                        <p className='embed__intput__label'>Input area background</p>
                                                        <div className='border rounded px-1 mt-1 flex items-center text-xs gap-4'>
                                                            <input
                                                                type="color"
                                                                value={widgetSettings.input_area_bg}
                                                                onChange={(e) => {
                                                                    setWidgetSettings({
                                                                        ...widgetSettings,
                                                                        input_area_bg: e.target.value
                                                                    })
                                                                }}
                                                            />
                                                            <span>{widgetSettings.input_area_bg}</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="content__card">
                                                    <h2 className='font-semibold text-sm'>Effects</h2>
                                                    <div className='w-full mt-2'>
                                                        <p className='font-semibold text-xs'>Animation</p>
                                                        <p className='text-[11px] text-gray-400'>
                                                            Choose entrance animation for the widget
                                                        </p>

                                                        <ButtonGroup
                                                            className={'mt-1 text-xs flex-wrap items-start'}
                                                            data={[
                                                                { label: 'None', value: 'none', icon: RxValueNone },
                                                                { label: 'Fade', value: 'fade', icon: GiStripedSun },
                                                                { label: 'Slide', value: 'slide', icon: GoArrowRight },
                                                                { label: 'Bounce', value: 'bounce', icon: TbBounceLeft }
                                                            ]}
                                                            value={widgetSettings.window_animation}
                                                            onChange={(v) => {
                                                                setWidgetSettings({
                                                                    ...widgetSettings,
                                                                    window_animation: v
                                                                })
                                                            }}
                                                        />
                                                    </div>
                                                    <div className='w-full flex items-center justify-between mt-4'>
                                                        <p className='embed__intput__label'>Show window shadow</p>
                                                        <MySwitch
                                                            size='md'
                                                            value={widgetSettings.show_window_shadow}
                                                            onChange={(v) => {
                                                                setWidgetSettings({
                                                                    ...widgetSettings,
                                                                    show_window_shadow: v
                                                                })
                                                            }}
                                                        />
                                                    </div>
                                                    <div className='w-full flex items-center justify-between mt-4'>
                                                        <p className='embed__intput__label'>Show window background image</p>
                                                        <MySwitch
                                                            size='md'
                                                            value={widgetSettings.show_window_bg_img}
                                                            onChange={(v) => {
                                                                setWidgetSettings({
                                                                    ...widgetSettings,
                                                                    show_window_bg_img: v
                                                                })
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <ChatPreview settings={widgetSettings} />
                                    </div>
                                )
                            }

                            {
                                activeTab === "contact-info" && (
                                    <>
                                        <div className='w-full flex flex-col md:flex-row items-start gap-5'>
                                            <div className='w-full md:min-w-[50%]'>
                                                <div className="content__card">
                                                    <div>
                                                        <h2 className='font-semibold'>Contact Setup</h2>
                                                        <p className='text-[11px] text-gray-400 max-w-87.5'>
                                                            How Would You Like Visitors to Contact You
                                                        </p>
                                                    </div>

                                                    <div className='w-full text-xs mt-4'>
                                                        <p className='font-semibold'>Whatsapp Number</p>
                                                        <input type='text'
                                                            rows={4}
                                                            className='border rounded outline-none w-full mt-1 p-2'
                                                            onChange={(e) => {
                                                                setWidgetSettings({
                                                                    ...widgetSettings,
                                                                    whatsapp_number: e.target.value
                                                                })
                                                            }}
                                                            value={widgetSettings.whatsapp_number}
                                                        />
                                                    </div>

                                                    <div className='w-full text-xs mt-4'>
                                                        <p className='font-semibold'>Contact Number</p>
                                                        <input type='text'
                                                            rows={4}
                                                            className='border rounded outline-none w-full mt-1 p-2'
                                                            onChange={(e) => {
                                                                setWidgetSettings({
                                                                    ...widgetSettings,
                                                                    phone_number: e.target.value
                                                                })
                                                            }}
                                                            value={widgetSettings.phone_number}
                                                        />
                                                    </div>

                                                    <div className='w-full text-xs mt-4'>
                                                        <p className='font-semibold'>Email Address</p>
                                                        <input type='text'
                                                            rows={4}
                                                            className='border rounded outline-none w-full mt-1 p-2'
                                                            onChange={(e) => {
                                                                setWidgetSettings({
                                                                    ...widgetSettings,
                                                                    email: e.target.value
                                                                })
                                                            }}
                                                            value={widgetSettings.email}
                                                        />
                                                    </div>


                                                    <div className='w-full mt-4'>
                                                        <p className='font-semibold text-xs'>Icon Background Color</p>
                                                        <p className='text-[11px] text-gray-400'>
                                                            Choose icon background color
                                                        </p>
                                                        <div className='w-full flex items-center'>
                                                            <CirclePicker
                                                                className='mt-1'
                                                                colors={['darkblue', 'hotpink', 'lightgreen', 'orange', 'black']}
                                                                onChange={(c) => {
                                                                    setWidgetSettings({
                                                                        ...widgetSettings,
                                                                        contact_icon_bg: c.hex
                                                                    })
                                                                }}
                                                            />
                                                            <MyPicker
                                                                id='iconbg'
                                                                value={widgetSettings.contact_icon_bg}
                                                                onChange={(c) => {
                                                                    setWidgetSettings({
                                                                        ...widgetSettings,
                                                                        contact_icon_bg: c
                                                                    })
                                                                }}
                                                            />
                                                        </div>
                                                    </div>

                                                    <div className='w-full mt-4'>
                                                        <p className='font-semibold text-xs'>Icon Color</p>
                                                        <p className='text-[11px] text-gray-400'>
                                                            Choose icon color
                                                        </p>
                                                        <div className='w-full flex items-center'>
                                                            <CirclePicker
                                                                className='mt-1'
                                                                colors={['darkblue', 'hotpink', 'lightgreen', 'orange', 'black']}
                                                                onChange={(c) => {
                                                                    setWidgetSettings({
                                                                        ...widgetSettings,
                                                                        contact_icon_fg: c.hex
                                                                    })
                                                                }}
                                                            />
                                                            <MyPicker
                                                                id='iconfg'
                                                                value={widgetSettings.contact_icon_fg}
                                                                onChange={(c) => {
                                                                    setWidgetSettings({
                                                                        ...widgetSettings,
                                                                        contact_icon_fg: c
                                                                    })
                                                                }}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <ChatPreview settings={widgetSettings} />
                                        </div>
                                    </>
                                )
                            }

                            {/* {
                                activeTab === "speak" && (
                                    <div className='content__card flex flex-col md:flex-row md:items-start gap-4'>
                                        <div className='w-full flex flex-col gap-3'>
                                            <div>
                                                <p className='text-xs font-semibold'>Voice Rate</p>
                                                <select
                                                    className='w-full border rounded p-1.5 text-xs mt-1 outline-none'
                                                    value={widgetSettings.speak_rate}
                                                    onChange={(e) => {
                                                        setWidgetSettings({
                                                            ...widgetSettings,
                                                            speak_rate: Number(e.target.value)
                                                        })
                                                    }}
                                                >
                                                    <option value="0.5">Slow</option>
                                                    <option value="1">Normal</option>
                                                    <option value="1.5">Fast</option>
                                                    <option value="2">Very fast</option>
                                                </select>
                                            </div>
                                            <div>
                                                <p className='text-xs font-semibold'>Voice Pitch</p>
                                                <select
                                                    className='w-full border rounded p-1.5 text-xs mt-1 outline-none'
                                                    value={widgetSettings.speak_pitch}
                                                    onChange={(e) => {
                                                        setWidgetSettings({
                                                            ...widgetSettings,
                                                            speak_pitch: Number(e.target.value)
                                                        })
                                                    }}
                                                >
                                                    <option value="0">Very low</option>
                                                    <option value="0.5">Low</option>
                                                    <option value="1">Normal</option>
                                                    <option value="1.5">High</option>
                                                    <option value="2">Very High</option>
                                                </select>
                                            </div>
                                            <div>
                                                <p className='text-xs font-semibold'>Volume</p>
                                                <input
                                                    type="range"
                                                    className='custom-range'
                                                    value={Number(widgetSettings.speak_volume) * 100}
                                                    min={0}
                                                    max={100}
                                                    step={1}
                                                    title={Number(widgetSettings.speak_volume) * 100}
                                                    onChange={(e) => {
                                                        setWidgetSettings({
                                                            ...widgetSettings,
                                                            speak_volume: Number(e.target.value) / 100
                                                        });
                                                    }}
                                                />
                                            </div>
                                        </div>

                                        <div className='w-full flex flex-col justify-center items-center'>
                                            <div className="flex items-end h-8 gap-1 mt-5">
                                                {bar.map((bar) => (
                                                    <span
                                                        key={bar}
                                                        className={`w-1 bg-blue-500 rounded-full ${isPaly && "animate-wave"}`}
                                                        style={{
                                                            animationDelay: `${bar * 0.1}s`,
                                                            height: isPaly ? `${bar+3}px` : `${bar}px`
                                                        }}
                                                    />
                                                ))}
                                            </div>
                                            <div className='w-full flex items-stretch text-xs mt-4 gap-3'>
                                                <div className='w-[80%]'>
                                                    <p className='font-semibold'>Sample Text</p>
                                                    <textarea
                                                        rows={3}
                                                        className='border outline-none rounded w-full text-xs p-3 mt-1'
                                                        value={sampleText}
                                                        onChange={(e) => {
                                                            setSampleText(e.target.value)
                                                        }}
                                                    ></textarea>
                                                </div>
                                                <div className='w-[20%] flex flex-col gap-1 mt-4'>
                                                    <button
                                                        className='bg-blue-400 text-white rounded px-1 h-full cursor-pointer'
                                                        onClick={() => {
                                                            speak(sampleText);
                                                            setIsPlay(true);
                                                        }}
                                                    >
                                                        <FaPlay className='inline mr-1' />Start
                                                    </button>
                                                    <button
                                                        className='bg-red-400 text-white rounded px-1 h-full cursor-pointer'
                                                        onClick={() => {
                                                            window.speechSynthesis.cancel();
                                                            setIsPlay(false);
                                                        }}
                                                    >
                                                        <FaStop className='inline mr-1' /> Stop
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )
                            } */}
                        </section>

                        <div className='w-full bg-white p-3 rounded mt-4 right-2 text-end text-xs shadow border'>
                            <button
                                onClick={resetDefault}
                                className='rounded px-2 py-2 border hover:border-gray-500 mr-2 cursor-pointer'
                            >
                                Reset to Default
                            </button>
                            <button
                                onClick={updateWidgetSetting}
                                className='rounded px-2 py-2 bg-blue-500 hover:bg-blue-600 text-white cursor-pointer'
                            >
                                Save Changes
                            </button>
                        </div>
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

export default Embed