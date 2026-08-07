import React, { useState } from 'react'
import { motion } from "motion/react";

import { TfiPencilAlt } from "react-icons/tfi";
import { BsFiletypePdf } from "react-icons/bs";
import { IoClose } from "react-icons/io5";
import { LuFileText } from "react-icons/lu";
import { FiUpload } from "react-icons/fi";
import { IoArrowBack } from "react-icons/io5";
import useToast from '@/hooks/useToast';
import Toast from './Toast';
import Cookies from 'js-cookie';



const KnowledgeDialog = ({ open, setOpen }) => {
    const token = Cookies.get('crawlid');
    const { toast, showToast, hideToast } = useToast();
    // null=`Show options` | Other wise option wise upload options
    const [uploadKnowledge, setUploadKnowledge] = useState(null)
    const propertyId = localStorage.getItem('current-prop');
    const [fileData, setFileData] = useState({ data: '', filename: '' })
    const [loading, setLoading] = useState(false);
    const [manualContent, setManualContent] = useState('')



    const fielPicker = (type) => {
        const fileElement = document.createElement("input")
        fileElement.type = "file"

        fileElement.addEventListener('change', (e) => {
            const file = e.target.files[0]
            if (!file) return;

            const fileName = file.name;

            if (!fileName.endsWith(type)) {
                return showToast({ message: "Invalid file", type: 'error' });
            }

            const reader = new FileReader()
            reader.onload = () => {
                setFileData({
                    data: reader.result,
                    filename: fileName
                })
            }
            reader.readAsDataURL(file)
        })

        fileElement.click()
    }

    const uploadAndCrawl = async () => {
        try {
            setLoading(true)
            const URL = `${import.meta.env.VITE_API_URL}/api/v1/web/crawl`;
            const req = await fetch(URL, {
                method: "POST",
                headers: {
                    "Content-Type": 'application/json'
                },
                body: JSON.stringify({
                    token,
                    propertyId,
                    type: uploadKnowledge,
                    base64FileData: fileData.data,
                    fileName: fileData.filename,
                    manualContent
                })
            })
            const res = await req.json();

            if (req.status === 409) {
                showToast({ message: res.err, type: 'error' });
                return;
            }

            if (req.status !== 200) {
                showToast({ message: res.err, type: 'error' });
                return;
            }

            showToast({ message: res.message, type: 'success' });
            setFileData({});
            setManualContent('')
            return;

        } catch (err) {
            showToast({ message: "Something went wrong!", type: 'error' });
        } finally {
            setLoading(false);
        }
    }




    if (!open) {
        return;
    }

    return (
        <div className='w-full h-full bg-[#00000027] z-99999 absolute top-0 flex items-center justify-center' >
            <motion.div
                className='rounded-lg bg-white w-[60%] p-6 relative'
                initial={{ y: -100 }}
                animate={{ y: 0 }}
                transition={{
                    duration: 0.4,
                    ease: "easeOut",
                }}
            >
                <div
                    onClick={() => {
                        setOpen(false);
                        setUploadKnowledge(null);
                    }}
                    className='absolute bg-white p-1 rounded-full shadow -top-3 -right-3 cursor-pointer hover:text-red-400'>
                    <IoClose size={20} />
                </div>
                <div className='overflow-hidden'>
                    {
                        uploadKnowledge === null && (
                            <motion.div
                                initial={{ y: -100 }}
                                animate={{ y: 0 }}
                                transition={{
                                    duration: 0.4,
                                    ease: "easeOut",
                                }}
                            >
                                <h1 className='text-xl font-bold'>
                                    Add more knowledge
                                </h1>
                                <p className='mt-1 text-sm text-black'>
                                    Choose how you want to provide CrawlBot with knowledge.
                                </p>

                                <div className='w-full grid grid-cols-2 md:grid-cols-3 gap-4 mt-6'>
                                    <div className='add__know__card' onClick={() => setUploadKnowledge('manual')}>
                                        <TfiPencilAlt className='font-bold mb-4' size={20} />
                                        <h1 className=' my-2 text-black'>Add Manually</h1>
                                        <p className='text-sm text-gray-600'>Manually write your own specific.</p>
                                    </div>
                                    <div className='add__know__card' onClick={() => setUploadKnowledge('txt')}>
                                        <LuFileText className='font-bold mb-4' size={20} />
                                        <h1 className=' my-2 text-black'>Upload Text File</h1>
                                        <p className='text-sm text-gray-600'>Add Text file</p>
                                    </div>
                                    <div className='add__know__card' onClick={() => setUploadKnowledge('pdf')}>
                                        <BsFiletypePdf className='font-bold mb-4' size={20} />
                                        <h1 className=' my-2 text-black'>Upload PDF</h1>
                                        <p className='text-sm text-gray-600'>Add a PDF to the AI Agent's knowledge base.</p>
                                    </div>
                                </div>
                            </motion.div>
                        )
                    }

                    {
                        uploadKnowledge === 'pdf' && (
                            <motion.div
                                initial={{ y: 100 }}
                                animate={{ y: 0 }}
                                transition={{
                                    duration: 0.4,
                                    ease: "easeOut",
                                }}
                            >
                                <div className='flex items-center gap-1'>
                                    <IoArrowBack size={25} className='cursor-pointer hover:bg-gray-200 rounded p-1'
                                        onClick={() => setUploadKnowledge(null)}
                                    />
                                    <h1 className='text-xl font-bold'>
                                        Upload PDF
                                    </h1>
                                </div>

                                <p className='mt-1 text-sm text-black'>
                                    Add a PDF to your knowledge base. AI Agent will use it to answer customer questions.
                                </p>

                                <div
                                    className='mt-6 h-50 border border-dashed border-gray-200 rounded flex flex-col items-center justify-center cursor-pointer'
                                    onClick={() => fielPicker('.pdf')}
                                >
                                    <FiUpload size={20} />
                                    <p className='text-blue-500 text-sm'>{fileData.filename || 'Browse'}</p>
                                    <p className='text-gray-400 text-xs'>Up to 30 MB in size. Only accepts .PDF files</p>
                                </div>
                                <button
                                    onClick={uploadAndCrawl}
                                    disabled={loading}
                                    className='bg-blue-400 rounded text-white px-2 py-1.5 text-xs float-end mt-2 cursor-pointer'
                                >
                                    {loading ? 'Uploading...' : 'Upload'}
                                </button>
                            </motion.div>
                        )
                    }

                    {
                        uploadKnowledge === 'txt' && (
                            <motion.div
                                initial={{ y: 100 }}
                                animate={{ y: 0 }}
                                transition={{
                                    duration: 0.4,
                                    ease: "easeOut",
                                }}
                            >
                                <div className='flex items-center gap-1'>
                                    <IoArrowBack size={25} className='cursor-pointer hover:bg-gray-200 rounded p-1'
                                        onClick={() => setUploadKnowledge(null)}
                                    />
                                    <h1 className='text-xl font-bold'>
                                        Upload Text File
                                    </h1>
                                </div>

                                <p className='mt-1 text-sm text-black'>
                                    Add a Text File to your knowledge base. AI Agent will use it to answer customer questions.
                                </p>

                                <div className='mt-6 h-50 border border-dashed border-gray-200 rounded flex flex-col items-center justify-center cursor-pointer'
                                    onClick={() => fielPicker('.txt')}
                                >
                                    <FiUpload size={20} />
                                    <p className='text-blue-500 text-sm'>{fileData.filename || 'Browse'}</p>
                                    <p className='text-gray-400 text-xs'>Up to 10 MB in size. Only accepts .txt files</p>
                                </div>
                                <button
                                    onClick={uploadAndCrawl}
                                    disabled={loading}
                                    className='bg-blue-400 rounded text-white px-2 py-1.5 text-xs float-end mt-2 cursor-pointer'
                                >
                                    {loading ? 'Uploading...' : 'Upload'}
                                </button>
                            </motion.div>
                        )
                    }

                    {
                        uploadKnowledge === 'manual' && (
                            <motion.div
                                initial={{ y: 100 }}
                                animate={{ y: 0 }}
                                transition={{
                                    duration: 0.4,
                                    ease: "easeOut",
                                }}
                            >
                                <div className='flex items-center gap-1'>
                                    <IoArrowBack size={25} className='cursor-pointer hover:bg-gray-200 rounded p-1'
                                        onClick={() => setUploadKnowledge(null)}
                                    />
                                    <h1 className='text-xl font-bold'>
                                        Write knowledge data here
                                    </h1>
                                </div>

                                <p className='mt-1 text-sm text-black'>
                                    This data to your knowledge base. AI Agent will use it to answer customer questions.
                                </p>

                                <textarea
                                    placeholder='Write here...'
                                    className='w-full border outline-none p-2 text-xs rounded mt-6'
                                    rows={10}
                                    onChange={(e)=>setManualContent(e.target.value)}
                                    value={manualContent}
                                ></textarea>
                                <button
                                    onClick={uploadAndCrawl}
                                    disabled={loading}
                                    className='bg-blue-400 rounded text-white px-2 py-1.5 text-xs float-end mt-2 cursor-pointer'
                                >
                                    {loading ? 'Uploading...' : 'Upload'}
                                </button>
                            </motion.div>
                        )
                    }
                </div>
            </motion.div>

            <Toast
                message={toast.message}
                type={toast.type}
                isVisible={toast.isVisible}
                onClose={hideToast}
            />
        </div>

    )
}

export default KnowledgeDialog