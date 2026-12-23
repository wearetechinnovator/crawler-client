import { useSelector } from 'react-redux';
import { useState } from 'react'
import { motion } from "motion/react";
import { AiOutlineGlobal } from "react-icons/ai";
import { TfiPencilAlt } from "react-icons/tfi";
import { BsFiletypePdf } from "react-icons/bs";
import { IoClose } from "react-icons/io5";
import { LuFileText } from "react-icons/lu";
import { FiUpload } from "react-icons/fi";
import { IoArrowBack } from "react-icons/io5";
import { IoShieldCheckmarkOutline } from "react-icons/io5";
import { FaRegSave } from "react-icons/fa";
import { MdOutlineWatchLater } from "react-icons/md";
import { PiMicrosoftExcelLogoFill } from "react-icons/pi";
import useToast from '@/hooks/useToast';
import Toast from './Toast';
import Cookies from 'js-cookie';
import { isNumber, isValidUrl } from '@/helper/validators';
import { addKnowledge } from '@/api/knowledgebase';
import Loader from './Loading';
import { MAX_CRAWL_PAGE, VERIFICATION_FILE } from '@/helper/constants';
import { checkVerification } from '@/api/property';



const initialWebsiteData = { verify: false, name: '', max_page: MAX_CRAWL_PAGE };

const KnowledgeDialog = ({ open, setOpen, getData }) => {
    const token = Cookies.get('crawlid');
    const { toast, showToast, hideToast } = useToast();
    // null=`Show options` | Other wise option wise upload options
    const [uploadKnowledge, setUploadKnowledge] = useState(null)
    const propertyId = useSelector(state => state.property.currentPropertyId);
    const [fileData, setFileData] = useState({ data: '', filename: '' })
    const [loading, setLoading] = useState(false);
    const [manualContent, setManualContent] = useState('');

    // veriry: When user click on verify button then open verify options;
    const [websiteData, setWebsiteData] = useState(initialWebsiteData);
    // Newly created webiste data store here;
    const [website, setWebsite] = useState(null);
    //'waiting', 'success', 'failed'
    const [verificationState, setVerificationState] = useState(null);
    const [showVerificationDownloadSection, setShowVerificationDownloadSection] = useState(true);



    const fielPicker = (type) => {
        const fileElement = document.createElement("input")
        fileElement.type = "file"
        fileElement.accept = type.join(",")

        fileElement.addEventListener('change', (e) => {
            const file = e.target.files[0]
            if (!file) return;

            const fileName = file.name;

            if (!type.some(ext => fileName.toLowerCase().endsWith(ext))) {
                return showToast({ message: "Invalid file", type: 'error' });
            }

            setLoading(true);
            const reader = new FileReader()
            reader.onerror = () => showToast({ message: "Could not read this file.", type: "error" });
            reader.onloadend = () => setLoading(false);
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
            setFileData({ data: '', filename: '' });
            setManualContent('');
            getData(res.data);
            return;

        } catch {
            showToast({ message: "Something went wrong!", type: 'error' });
        } finally {
            setLoading(false);
        }
    }

    const downloadFile = async () => {
        try {
            setLoading(true);
            const URL = `${import.meta.env.VITE_API_URL}/api/v1/knowledge-source/website-verification/${website._id}`;
            const req = await fetch(URL, {
                headers: {
                    "x-crawler": token
                }
            })
            if (req.status !== 200) {
                const res = await req.json();
                showToast({ message: res.err, type: 'error' });
                return;
            }

            const blob = await req.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = VERIFICATION_FILE;

            document.body.appendChild(a);
            a.click();

            a.remove();
            window.URL.revokeObjectURL(url);
        } catch (err) {
            console.log(err)
            showToast({ message: 'Something went wrong', type: 'error' });
            return;
        } finally {
            setLoading(false);
        }
    }

    const saveWebsite = async () => {
        if (!isValidUrl(websiteData.name.trim())) {
            showToast({ message: 'Please enter a valid URL (e.g. https://example.com)', type: 'error' });
            return;
        }
        const maxPages = Number(websiteData.max_page);
        if (!isNumber(websiteData.max_page) || !Number.isSafeInteger(maxPages) || maxPages < 1) {
            showToast({ message: 'Max pages must be a whole number of at least 1.', type: 'error' });
            return;
        }

        try {
            setLoading(true);
            const { res, status } = await addKnowledge({
                propertyId,
                type: uploadKnowledge,
                name: websiteData.name,
                max_page: maxPages
            });

            if (status !== 201) {
                return showToast({ message: res.err, type: 'error' });
            }

            showToast({ message: res.msg, type: 'success' });
            setWebsite(res.data);
            setWebsiteData({ ...websiteData, verify: true });
            getData(res.data);
        } catch (err) {
            console.log(err)
            showToast({ message: "Something went wrong!", type: 'error' });
        } finally {
            setLoading(false);
        }

    }

    const verifyWebsite = async () => {
        setShowVerificationDownloadSection(false)
        setVerificationState('waiting');

        try {
            const { status } = await checkVerification(website._id);
            if (status !== 200) {
                setVerificationState('failed');
                setShowVerificationDownloadSection(true);
                return;
            }

            setVerificationState('success');
            getData();
        } catch {
            setVerificationState('failed');
            setShowVerificationDownloadSection(true);
        }
    };

    const closeDialog = (back = false) => {
        if (loading || verificationState === 'waiting') return;
        setFileData({ data: '', filename: '' });
        setManualContent('');
        setWebsite(null);
        setWebsiteData(initialWebsiteData);
        setVerificationState(null);
        setShowVerificationDownloadSection(true);

        if (!back) setOpen(false);
        setUploadKnowledge(null);
    }



    if (!open) {
        return;
    }

    return (
        <div onClick={() => closeDialog()} className='w-full h-full bg-[#00000027] z-99999 absolute top-0 flex items-center justify-center backdrop-blur-[2px]' >
            <motion.div
                className='rounded-lg bg-white w-[90%] lg:w-[60%] p-6 relative'
                initial={{ y: -100 }}
                animate={{ y: 0 }}
                transition={{
                    duration: 0.4,
                    ease: "easeOut",
                }}
                onClick={(e) => {
                    e.stopPropagation()
                }}
            >
                <div
                    onClick={() => closeDialog()}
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
                                    <div className='add__know__card' onClick={() => setUploadKnowledge('website')}>
                                        <AiOutlineGlobal className='font-bold mb-4' size={20} />
                                        <h1 className=' my-2 text-black'>Add Website</h1>
                                        <p className='text-sm text-gray-600'>
                                            Add a Website URL to the AI Agent's Knowledge Base
                                        </p>
                                    </div>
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
                                    <div className='add__know__card' onClick={() => setUploadKnowledge('excel')}>
                                        <PiMicrosoftExcelLogoFill className='font-bold mb-4' size={20} />
                                        <h1 className=' my-2 text-black'>Upload Excel/CSV</h1>
                                        <p className='text-sm text-gray-600'>Add a Excel/CSV to the AI Agent's knowledge base.</p>
                                    </div>
                                </div>
                            </motion.div>
                        )
                    }

                    {
                        uploadKnowledge === 'website' && (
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
                                        onClick={() => closeDialog(true)}
                                    />
                                    <h1 className='text-xl font-bold'>
                                        Add Website
                                    </h1>
                                </div>

                                <p className='mt-1 text-sm text-black'>
                                    Add a website URL to the AI Agent's knowledge base to crawl and learn from its content.
                                </p>

                                {
                                    websiteData.verify === false ? (
                                        <>
                                            <div className='mt-6 flex flex-col gap-3 sm:flex-row text-sm'>
                                                <label className='flex min-w-0 flex-1 flex-col gap-1'>
                                                    Website URL
                                                    <input type="text"
                                                        placeholder='Enter URL here'
                                                        className='border rounded w-full outline-none p-2 focus:border-blue-400'
                                                        value={websiteData.name}
                                                        onChange={e => setWebsiteData({ ...websiteData, name: e.target.value })}
                                                    />
                                                </label>
                                                <label className='flex flex-col gap-1 sm:w-35'>
                                                    Max pages
                                                    <input type="number" min="1" step="1" required
                                                        className='border rounded w-full outline-none p-2 focus:border-blue-400'
                                                        value={websiteData.max_page}
                                                        onChange={e => setWebsiteData({ ...websiteData, max_page: e.target.value })}
                                                    />
                                                </label>
                                            </div>
                                            <button
                                                onClick={saveWebsite}
                                                disabled={loading}
                                                className='bg-blue-400 rounded text-white py-2 px-3 text-xs float-end mt-4 cursor-pointer'
                                            >
                                                <FaRegSave size={16} className='inline' /> Save
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <div className='mt-4 border w-full p-4 rounded flex items-center justify-center flex-col'>
                                                {/* Status Visual Icons */}
                                                {verificationState === 'waiting' && (
                                                    <>
                                                        <div className="w-16 h-16 rounded-full border-2 border-dashed border-secondary/40 flex items-center justify-center mb-6 relative animate-spin">
                                                            <span className="material-symbols-outlined text-blue-400 text-[40px] animate-pulse  ">satellite_alt</span>
                                                            <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-secondary animate-spin"></div>
                                                        </div>
                                                        <div className="text-center flex flex-col items-center">
                                                            <h3 className="text-headline-md text-xl font-bold text-on-surface mb-3">Waiting for Verification</h3>
                                                            <code className="text-[12px] font-mono px-3.5 py-1 bg-surface-container-high rounded border border-outline-variant text-on-surface-variant font-semibold">
                                                                IDLE_STATE_AWAITING_TRIGGER
                                                            </code>
                                                        </div>
                                                    </>

                                                )}

                                                {verificationState === 'failed' && (
                                                    <>
                                                        <div className="w-16 h-16 rounded-full bg-error/10 border-2 border-error/30 flex items-center justify-center mb-6 shadow-[0_0_20px_rgba(239,68,68,0.15)] animate-in zoom-in duration-300">
                                                            <span className="material-symbols-outlined text-error text-[40px]">warning</span>
                                                        </div>
                                                        <div className="text-center flex flex-col items-center max-w-md animate-in fade-in duration-300 mb-4">
                                                            <h3 className="text-headline-md text-xl font-bold text-on-surface">Verification Failed</h3>
                                                            <p className="text-xs text-on-surface-variant leading-relaxed">
                                                                We could not detect the crawler file on the target domain. Please ensure the snippet is placed correctly in the root.
                                                            </p>
                                                        </div>
                                                    </>
                                                )}

                                                {verificationState === 'success' && (
                                                    <>
                                                        <div className="w-16 h-16 rounded-full bg-emerald-500/10 border-2 border-emerald-500/30 flex items-center justify-center mb-6 relative shadow-[0_0_20px_rgba(16,185,129,0.15)] animate-in zoom-in duration-300">
                                                            <div className="absolute -inset-2 rounded-full border border-emerald-500/20 animate-ping duration-1000"></div>
                                                            <div className="absolute -inset-4 rounded-full border border-emerald-500/10 animate-ping duration-1500"></div>
                                                            <span className="material-symbols-outlined text-emerald-400 text-[40px] font-bold  ">check</span>
                                                        </div>
                                                        <div className="text-center flex flex-col items-center animate-in fade-in duration-300">
                                                            <h3 className="text-headline-md text-xl font-bold text-emerald-400 mb-3">Property Verified</h3>
                                                            <button onClick={() => closeDialog()} className="bg-blue-500 text-white rounded px-3 py-2 text-xs cursor-pointer">Done</button>
                                                        </div>
                                                    </>
                                                )}

                                                {
                                                    showVerificationDownloadSection && (
                                                        <>
                                                            <h4 className="text-base font-bold text-on-surface ">Verification File</h4>
                                                            <p className="text-body-sm text-on-surface-variant text-[13px]">
                                                                Upload this verification hash file to your web server's primary public folder directory.
                                                            </p>

                                                            <div className="mt-4 bg-surface-container border border-outline-variant p-4 rounded-lg flex items-center gap-4 font-mono text-[12px]">
                                                                <span className="text-on-surface font-semibold block">crawlbot-ai.json</span>
                                                                <button
                                                                    onClick={() => downloadFile()}
                                                                    className="bg-surface hover:bg-surface-container border border-outline-variant px-3 py-1.5 rounded cursor-pointer transition-colors flex items-center gap-1.5"
                                                                >
                                                                    {
                                                                        loading ?
                                                                            <Loader />
                                                                            : <span aria-hidden="true" className="material-symbols-outlined text-[16px] text-blue-400">download</span>
                                                                    }
                                                                    <span>Download</span>
                                                                </button>
                                                            </div>
                                                        </>
                                                    )
                                                }

                                            </div>
                                            <div hidden={verificationState === 'success'} className='flex justify-end gap-4 items-center'>
                                                <button
                                                    onClick={verifyWebsite}
                                                    disabled={loading || verificationState === 'waiting'}
                                                    className='bg-blue-400 rounded text-white py-2 px-3 text-xs float-end mt-4 cursor-pointer'
                                                >
                                                    <IoShieldCheckmarkOutline size={16} className='inline' /> Verify Connection
                                                </button>
                                                <button onClick={() => closeDialog()}
                                                    className='border-teal-400 border rounded  py-2 px-3 text-xs float-end mt-4 cursor-pointer'
                                                >
                                                    <MdOutlineWatchLater size={16} className='inline' /> Complete Later
                                                </button>
                                            </div>
                                        </>
                                    )
                                }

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
                                        onClick={() => closeDialog(true)}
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
                                    onClick={() => fielPicker(['.pdf'])}
                                >
                                    <FiUpload size={20} />
                                    <p className='text-blue-500 text-sm'>{fileData.filename || 'Browse'}</p>
                                    <p className='text-gray-400 text-xs'>Up to 30 MB in size. Only accepts .PDF files</p>
                                </div>
                                <button
                                    onClick={uploadAndCrawl}
                                    disabled={loading || !fileData.data}
                                    className='bg-blue-400 rounded text-white px-2 py-1.5 text-xs float-end mt-2 cursor-pointer'
                                >
                                    {loading ? 'Uploading...' : 'Upload'}
                                </button>
                            </motion.div>
                        )
                    }

                    {
                        uploadKnowledge === 'excel' && (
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
                                        onClick={() => closeDialog(true)}
                                    />
                                    <h1 className='text-xl font-bold'>
                                        Upload Excel/CSV
                                    </h1>
                                </div>

                                <p className='mt-1 text-sm text-black'>
                                    Add a EXCEL/CSV File to your knowledge base. AI Agent will use it to answer visitor questions.
                                </p>

                                <div
                                    className='mt-6 h-50 border border-dashed border-gray-200 rounded flex flex-col items-center justify-center cursor-pointer'
                                    onClick={() => fielPicker(['.xlsx', '.csv', '.xls'])}
                                >
                                    <FiUpload size={20} />
                                    <p className='text-blue-500 text-sm'>{fileData.filename || 'Browse'}</p>
                                    <p className='text-gray-400 text-xs'>Up to 30 MB in size. Only accepts .xlsx, .csv, .xls files</p>
                                </div>
                                <button
                                    onClick={uploadAndCrawl}
                                    disabled={loading || !fileData.data}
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
                                        onClick={() => closeDialog(true)}
                                    />
                                    <h1 className='text-xl font-bold'>
                                        Upload Text File
                                    </h1>
                                </div>

                                <p className='mt-1 text-sm text-black'>
                                    Add a Text File to your knowledge base. AI Agent will use it to answer customer questions.
                                </p>

                                <div className='mt-6 h-50 border border-dashed border-gray-200 rounded flex flex-col items-center justify-center cursor-pointer'
                                    onClick={() => fielPicker(['.txt'])}
                                >
                                    <FiUpload size={20} />
                                    <p className='text-blue-500 text-sm'>{fileData.filename || 'Browse'}</p>
                                    <p className='text-gray-400 text-xs'>Up to 10 MB in size. Only accepts .txt files</p>
                                </div>
                                <button
                                    onClick={uploadAndCrawl}
                                    disabled={loading || !fileData.data}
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
                                        onClick={() => closeDialog(true)}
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
                                    onChange={(e) => setManualContent(e.target.value)}
                                    value={manualContent}
                                ></textarea>
                                <button
                                    onClick={uploadAndCrawl}
                                    disabled={loading || !manualContent.trim()}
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
