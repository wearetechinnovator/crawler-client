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
                        <section className='w-full p-6'>
                            <div className="flex justify-between items-center w-full">
                                <h1 className="text-xl font-bold text-on-surface tracking-tight font-sans">
                                    API Access Keys
                                </h1>
                                <button
                                    onClick={rotateApiKey}
                                    className='bg-blue-500 rounded text-white px-3 py-1.5 text-xs font-bold cursor-pointer flex items-center gap-1.5'>
                                    {loading ? <Loading /> : <TiKey className='inline mb-1' size={20} />}
                                    Rotate API Key
                                </button>
                            </div>
                            <div className='w-full border border-gray-200 bg-white rounded-xl mt-3 p-4 shadow-md'>
                                <h2 className='font-semibold'>Public Key</h2>
                                <div
                                    className='relative mt-2 border border-blue-100 bg-gray-100 p-2 py-2.5 text-sm text-gray-500 rounded'>
                                    {publicKey}
                                    <div
                                        onClick={() => handleCopy(publicKey, setKeyCopy)}
                                        className='absolute right-1 top-1.25 bg-blue-200 rounded p-1 px-1.5 border border-gray-300 cursor-pointer'>
                                        {
                                            keyCopy ? (
                                                <>
                                                    <FaCheck className='inline' />
                                                    <span className='text-[11px] ml-1 text-gray-600 font-semibold'>Copied</span>
                                                </>
                                            ) : (
                                                <>
                                                    <MdContentCopy className='inline' />
                                                    <span className='text-[11px] ml-1 text-gray-600 font-semibold'>Copy</span>
                                                </>
                                            )
                                        }
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Embed ChatBot Initialization Script (below the split-layout) */}
                        <section className='w-full p-6'>
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                <div>
                                    <div className="flex items-center gap-3">
                                        <h1 className="text-xl font-bold text-on-surface tracking-tight font-sans">Embed Chatbot</h1>
                                    </div>
                                    <p className="text-[12px] text-on-surface-variant mt-0.5 opacity-85 font-sans leading-relaxed">
                                        Copy and paste the following snippets into your website's source code to enable the real-time Chatbot. This integration requires active API credentials for your domain.
                                    </p>
                                </div>
                            </div>

                            <div className="bg-white shadow-md border border-gray-300 rounded-xl p-5 flex flex-col gap-3 w-full mt-2">
                                <div className="flex justify-between items-center  ">
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm font-bold text-on-surface font-sans">
                                            Initialization Script
                                        </span>
                                    </div>
                                    <button
                                        onClick={() => handleCopy(jsSnippet, setCopied3)}
                                        className="bg-blue-200 rounded py-1.5 px-1.5 border border-gray-300 cursor-pointer text-xs"
                                    >
                                        {
                                            copied3 ? (
                                                <>
                                                    <FaCheck className='inline' />
                                                    <span className='text-[11px] ml-1 text-gray-600 font-semibold'>Copied</span>
                                                </>
                                            ) : (
                                                <>
                                                    <MdContentCopy className='inline' />
                                                    <span className='text-[11px] ml-1 text-gray-600 font-semibold'>Copy</span>
                                                </>
                                            )
                                        }
                                    </button>
                                </div>
                                <p className="text-[12px] text-on-surface-variant font-sans leading-relaxed">
                                    Initialize the widget with your unique API key. This script loads asynchronously to prevent blocking your main thread.
                                </p>
                                <div className="bg-surface-container-lowest border border-blue-100 rounded-lg p-4 font-mono text-[12px] text-emerald-400 leading-relaxed select-all overflow-x-auto whitespace-pre">
                                    {jsSnippet}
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

export default Embed