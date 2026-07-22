import React, { useState } from 'react';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import { TiKey } from "react-icons/ti";
import { MdContentCopy } from "react-icons/md";
import { FaCheck } from "react-icons/fa6";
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

import { chatIcons, sendIcons } from '@/helper/chatIcons';



const FONTFAMILY = [
    "Inter",
    "Roboto",
    "Poppins",
    "Manrope",
    "DM Sans",
    "Open Sans",
    "Nunito",
    "Work Sans",
    // "Plus Jakarta Sans",
    "Figtree",
]
const FONTSIZE = [
    '12',
    '14',
    '16',
    '20',
]
const LINEHEIGHT = [
    '1',
    '1.5',
    '2',
]
const Embed = () => {
    const token = Cookies.get("crawlid");
    const { toast, showToast, hideToast } = useToast();
    const [loading, setLoading] = useState(false);
    const [keyCopy, setKeyCopy] = useState(false);
    const [copied3, setCopied3] = useState(false);
    const propertyId = localStorage.getItem('current-prop');
    const [publicKey, setPublicKey] = useState(null);
    const property = useSelector((state) => state.property.properties.find(
        (p) => p._id.toString() === propertyId.toString()
    ));
    const jsSnippet = `<script src="http://localhost:5173/widget.js" data-key="${publicKey}"></script>`;
    const [activeTab, setActiveTab] = useState('startup-screen');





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
            const URL = `${import.meta.env.VITE_API_URL}/api/v1/properties/rotate-key`;
            const req = await fetch(URL, {
                method: 'PATCH',
                headers: {
                    "Content-Type": 'application/json'
                },
                body: JSON.stringify({ propertyId: propertyId, token })
            })
            const res = await req.json();

            if (req.status !== 200) {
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

    return (
        <>
            <div className="min-h-screen bg-background text-on-background flex relative">
                <Sidebar activeTab={'embed'} />
                <div className="content__body">
                    <Navbar />
                    <main>

                        {/* Api Key */}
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
                                    className='w-full md:w-[50%] relative mt-2 border border-blue-100 bg-gray-100 p-2 py-1.5 text-sm text-gray-500 rounded'>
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

                        {/* Tabs */}
                        <section className='mt-8'>
                            <div className='w-full flex items-center gap-10 border-b border-gray-300 pb-3'>
                                <div
                                    onClick={() => setActiveTab('general')}
                                    className={`embed__tab ${activeTab === "general" && 'active'}`}
                                >
                                    <IoSettingsOutline />
                                    <p>General</p>
                                </div>
                                <div
                                    onClick={() => setActiveTab('appearance')}
                                    className={`embed__tab ${activeTab === "appearance" && 'active'}`}
                                >
                                    <LuPalette />
                                    <p>Appearance</p>
                                </div>
                                <div
                                    onClick={() => setActiveTab('launcher')}
                                    className={`embed__tab ${activeTab === "launcher" && 'active'}`}
                                >
                                    <BsStars />
                                    <p>Launcher</p>
                                </div>
                                <div
                                    onClick={() => setActiveTab('startup-screen')}
                                    className={`embed__tab ${activeTab === "startup-screen" && 'active'}`}
                                >
                                    <RiChatNewFill />
                                    <p>Startup Screen</p>
                                </div>
                                <div
                                    onClick={() => setActiveTab('chat-window')}
                                    className={`embed__tab ${activeTab === "chat-window" && 'active'}`}
                                >
                                    <IoChatbubbleEllipsesOutline />
                                    <p>Chat Window</p>
                                </div>
                            </div>
                        </section>

                        {/* Tab Wise Component Section */}
                        <section className=''>
                            {
                                activeTab === "general" && (
                                    <>
                                        <div className='w-full flex items-stretch gap-5'>
                                            <div className='w-[50%]'>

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
                                            <div className='w-[50%] min-h-100 content__card overflow-y-auto'>
                                                <div>
                                                    <h2 className='font-semibold'>Live Preview</h2>
                                                </div>
                                                <ChatPreview />
                                            </div>
                                        </div>
                                    </>
                                )
                            }

                            {
                                activeTab === "appearance" && (
                                    <>
                                        <div className='w-full flex items-stretch gap-5'>
                                            <div className='min-w-[50%]'>
                                                <div className="content__card">
                                                    <div>
                                                        <h2 className='font-semibold'>Appearance</h2>
                                                        <p className='text-[11px] text-gray-400 max-w-87.5'>
                                                            Customize the look and feel of your chatbot widget.
                                                        </p>
                                                    </div>

                                                    <div className='w-full flex items-center gap-8 mt-4'>
                                                        <div className='text-xs w-full'>
                                                            <p className='font-semibold'>Primary Color</p>
                                                            <div className='border rounded px-1.5 flex items-center gap-2 mt-1'>
                                                                <input type="color"
                                                                    showHex
                                                                    className='rounded-full' />
                                                                #214f5
                                                            </div>
                                                        </div>
                                                        <div className='text-xs w-full'>
                                                            <p className='font-semibold'>Accent Color</p>
                                                            <div className='border rounded px-1.5 flex items-center gap-2 mt-1'>
                                                                <input
                                                                    type="color"
                                                                    value={'#1bd07b'}
                                                                    showHex
                                                                    className='rounded-full'
                                                                />
                                                                #1bd07b
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className='mt-6'>
                                                        <p className='font-semibold text-xs'>Border Radius</p>
                                                        <div className='w-full flex items-center gap-4'>
                                                            <input
                                                                type="range"
                                                                className='custom-range'
                                                            />
                                                            <input type="text"
                                                                disabled
                                                                className='border max-w-10 rounded text-xs p-1.5'
                                                                value={'16px'}
                                                            />
                                                        </div>
                                                    </div>

                                                    <div className='w-full flex items-center gap-8 mt-4'>
                                                        <div className='text-xs w-full'>
                                                            <p className='font-semibold'>Font Family</p>
                                                            <select
                                                                className='w-full border p-1 rounded mt-1 outline-none'
                                                            >
                                                                {FONTFAMILY.map(ff => (
                                                                    <option value={ff} className='capitalize'>{ff}</option>
                                                                ))}
                                                            </select>
                                                        </div>
                                                        <div className='text-xs w-full'>
                                                            <p className='font-semibold'>Font Size</p>
                                                            <ButtonGroup
                                                                className={'mt-1'}
                                                                data={[
                                                                    { label: 'Small', value: 'small' },
                                                                    { label: 'Medium', value: 'medium' },
                                                                    { label: 'Large', value: 'large' }
                                                                ]}
                                                                value={'small'}
                                                                onChange={(v) => {
                                                                    console.log(v)
                                                                }}
                                                            />
                                                        </div>
                                                    </div>

                                                    <div className='w-full mt-4 flex items-center gap-4'>
                                                        <div className='w-full flex items-center justify-between border rounded p-3'>
                                                            <div>
                                                                <p className='text-xs font-semibold'>Chat Bubble Shadow</p>
                                                                <p className='text-[11px] text-gray-400'>Show shadow around chat bubble</p>
                                                            </div>
                                                            <MySwitch
                                                                onChange={(v) => {
                                                                    console.log(v)
                                                                }}
                                                            />
                                                        </div>
                                                        <div className='w-full flex items-center justify-between border rounded p-3'>
                                                            <div>
                                                                <p className='text-xs font-semibold'>Glass Effect</p>
                                                                <p className='text-[11px] text-gray-400'>Apply glassmorphism effect</p>
                                                            </div>
                                                            <MySwitch
                                                                onChange={(v) => {
                                                                    console.log(v)
                                                                }}
                                                            />
                                                        </div>
                                                    </div>

                                                    <div className='w-full mt-4'>
                                                        <p className='font-semibold text-xs'>Animation</p>
                                                        <p className='text-[11px] text-gray-400'>
                                                            Choose entrance animation for the widget
                                                        </p>

                                                        <ButtonGroup
                                                            className={'mt-1 text-xs'}
                                                            data={[
                                                                { label: 'None', value: 'none', icon: RxValueNone },
                                                                { label: 'Fade', value: 'fade', icon: GiStripedSun },
                                                                { label: 'Slide', value: 'slide', icon: GoArrowRight },
                                                                { label: 'Bounce', value: 'bounce', icon: TbBounceLeft }
                                                            ]}
                                                            value={'none'}
                                                            onChange={(v) => {
                                                                console.log(v)
                                                            }}
                                                        />
                                                    </div>

                                                </div>
                                            </div>

                                            <div className='w-[50%] min-h-100 content__card overflow-y-auto'>
                                                <div>
                                                    <h2 className='font-semibold'>Live Preview</h2>
                                                </div>
                                                <ChatPreview />
                                            </div>
                                        </div>
                                    </>
                                )
                            }

                            {
                                activeTab === "launcher" && (
                                    <>
                                        <div className='w-full flex items-stretch gap-5'>
                                            <div className='min-w-[50%]'>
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
                                                                    console.log(c.hex)
                                                                }}
                                                            />
                                                            <MyPicker id='buttonStyle' />
                                                        </div>
                                                    </div>

                                                    <div className="w-full mt-4">
                                                        <p className='font-semibold text-xs'>Icons</p>
                                                        <ButtonGroup
                                                            className={'text-xl mt-1'}
                                                            data={chatIcons.map(c => ({ label: "", value: c.value, icon: c.icon }))}
                                                            value={'bottom-right'}
                                                            onChange={(v) => {
                                                                console.log(v)
                                                            }}
                                                        />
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
                                                            value={'bottom-right'}
                                                            onChange={(v) => {
                                                                console.log(v)
                                                            }}
                                                        />
                                                    </div>

                                                    <div className='w-full mt-4 text-xs'>
                                                        <p className='font-semibold '>Offset</p>
                                                        <p className='text-[11px] text-gray-400'>
                                                            Apply offset in pixel value
                                                        </p>
                                                        <div className='w-full flex items-center mt-3 gap-4'>
                                                            <div className='w-full flex items-center justify-between'>
                                                                <p>Bottom</p>
                                                                <input type="text"
                                                                    className='border outline-none rounded max-w-10 p-1'
                                                                />
                                                            </div>
                                                            <div className='w-full flex items-center justify-between'>
                                                                <p>Right</p>
                                                                <input type="text"
                                                                    className='border outline-none rounded max-w-10 p-1'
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
                                                            value={'small'}
                                                            onChange={(v) => {
                                                                console.log(v)
                                                            }}
                                                        />
                                                    </div>

                                                </div>
                                            </div>
                                            <div className='w-[50%] min-h-100 content__card overflow-y-auto'>
                                                <div>
                                                    <h2 className='font-semibold'>Live Preview</h2>
                                                </div>
                                                <ChatPreview />
                                            </div>
                                        </div>
                                    </>
                                )
                            }

                            {
                                activeTab === "startup-screen" && (
                                    <>
                                        <div className='w-full flex items-stretch gap-5'>
                                            <div className='min-w-[50%]'>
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
                                                        ></textarea>
                                                        <p className='text-end text-[10px] text-gray-400'>10/500</p>
                                                    </div>

                                                    {/* <div className='w-full text-xs mt-4'>
                                                        <p className='font-semibold'>Placeholder Text</p>
                                                        <input type="text"
                                                            className='outline-none border rounded p-2 w-full'
                                                        />
                                                        <p className='text-end text-[10px] text-gray-400'>10/500</p>
                                                    </div> */}

                                                    <div className='w-full text-xs mt-4'>
                                                        <p className='font-semibold'>Suggested Questions</p>
                                                        {
                                                            Array.from({ length: 4 }).map(q => {
                                                                return (
                                                                    <div className='w-full flex items-center gap-2 mt-2'>
                                                                        <button
                                                                            className='border rounded p-1.5 cursor-grab active:cursor-grabbing'
                                                                            onClick={() => { }}
                                                                        >
                                                                            <MdOutlineDragIndicator size={18} />
                                                                        </button>
                                                                        <input type="text"
                                                                            className='outline-none border rounded p-1.5 w-full'
                                                                        />
                                                                        <button
                                                                            className='border rounded p-1.5 cursor-pointer'
                                                                            onClick={() => { }}
                                                                        >
                                                                            <RiDeleteBinLine size={18} />
                                                                        </button>
                                                                    </div>
                                                                )
                                                            })
                                                        }
                                                        <button
                                                            className='mt-3 w-full border border-blue-400 rounded p-1.5 text-blue-500 font-semibold'
                                                        >
                                                            + Add Questions
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className='w-[50%] min-h-100 content__card overflow-y-auto'>
                                                <div>
                                                    <h2 className='font-semibold'>Live Preview</h2>
                                                </div>
                                                <ChatPreview />
                                            </div>
                                        </div>
                                    </>
                                )
                            }

                            {
                                activeTab === "chat-window" && (
                                    <div className='w-full flex flex-col md:flex-row items-stretch gap-5'>
                                        <div className='min-w-[60%] flex flex-col md:flex-row items-start gap-2'>
                                            <div className="min-w-[60%] content__card">
                                                <div>
                                                    <h2 className='font-semibold'>Chat Window Setting</h2>
                                                    <p className='text-[11px] text-gray-400 max-w-87.5'>
                                                        Customize your chat window
                                                    </p>
                                                </div>
                                            </div>
                                            <div className='min-w-[40%] content__card'>
                                                <h2 className='font-semibold'>Typography</h2>

                                                <div className='w-full mt-4 flex items-center gap-2'>
                                                    <div className='min-w-[50%]'>
                                                        <p className='text-xs font-semibold'>Font Family</p>
                                                        <select
                                                            className='w-full border rounded p-2 text-xs mt-1 outline-none'
                                                        >
                                                            {
                                                                FONTFAMILY.map(ff => (
                                                                    <option value={ff} className='capitalize'>{ff}</option>
                                                                ))
                                                            }
                                                        </select>
                                                    </div>
                                                    <div className='min-w-[50%]'>
                                                        <p className='text-xs font-semibold'>Font Size</p>
                                                        <select
                                                            className='border rounded p-2 text-xs mt-1 w-full outline-none'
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
                                                    <p className='text-xs font-semibold'>Line Height</p>
                                                    <select
                                                        className='border rounded p-2 text-xs mt-1 w-full outline-none'
                                                    >
                                                        {
                                                            LINEHEIGHT.map(fs => (
                                                                <option value={fs} className='capitalize'>{fs}</option>
                                                            ))
                                                        }
                                                    </select>
                                                </div>

                                                <hr className='my-3' />

                                                <h2 className='font-semibold'>Input Area</h2>
                                                <div className='min-w-[50%] mt-3'>
                                                    <p className='text-xs font-semibold'>Placeholder Text</p>
                                                    <input type="text"
                                                        className='p-1 border rounded outline-none mt-1'
                                                    />
                                                    <p className='text-end text-gray-400 text-[9px]'>10/100</p>
                                                </div>

                                                <div className='min-w-[50%] mt-3'>
                                                    <p className='text-xs font-semibold'>Send Button Style</p>
                                                    <ButtonGroup
                                                        className={'mt-1'}
                                                        data={sendIcons.map(sc => ({ label: '', value: sc.value, icon: sc.icon }))}
                                                        onChange={(v) => {
                                                            console.log(v)
                                                        }}
                                                    />
                                                </div>

                                                <div className='min-w-[50%] mt-3'>
                                                    <p className='text-xs font-semibold'>Input area background</p>
                                                    <div className='border rounded px-1 mt-1 flex items-center text-xs gap-4'>
                                                        <input
                                                            type="color"
                                                        />
                                                        <span>#ffff</span>
                                                    </div>
                                                </div>

                                            </div>
                                        </div>
                                        <div className='w-[50%] min-h-100 content__card overflow-y-auto'>
                                            <div>
                                                <h2 className='font-semibold'>Live Preview</h2>
                                            </div>
                                            <ChatPreview />
                                        </div>
                                    </div>
                                )
                            }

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

export default Embed