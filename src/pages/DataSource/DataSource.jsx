import { useSelector } from 'react-redux';
import Navbar from '@/components/Navbar'
import Sidebar from '@/components/Sidebar'
import { useEffect, useEffectEvent, useState } from 'react';
import { motion } from "motion/react";
import Cookies from 'js-cookie';
import moment from 'moment/moment';
import { BRAND_NAME, pageLimit } from '@/helper/constants';
import useToast from '@/hooks/useToast';
import Toast from '@/components/Toast';
import Pagination from '@/components/Pagination';
import KnowledgeDialog from '@/components/KnowledgeDialog';
import ConfirmDialog from '@/components/ConfirmDialog';
import { DownloadTableExcel } from 'react-export-table-to-excel';
import { io } from "socket.io-client";
import NoData from '../../assets/img/no_data.svg'

import { BsDatabaseUp } from "react-icons/bs";
import { PiMicrosoftExcelLogo } from "react-icons/pi";
import { IoMdAdd } from 'react-icons/io';
import { FaRegTrashAlt } from "react-icons/fa";
import { IoShieldCheckmarkOutline } from 'react-icons/io5';
import { TfiReload } from "react-icons/tfi";
import { useNavigate } from 'react-router-dom';
import { FaRegEye } from 'react-icons/fa6';
import ViewCrawlLogDialog from '@/components/ViewCrawlLogDialog';
import { BiEdit } from 'react-icons/bi';
import KnowledgeEditDialog from '@/components/KnowledgeEditDialog';




const DataSource = () => {
    const token = Cookies.get('crawlid');
    const navigate = useNavigate()
    const propertyId = useSelector(state => state.property.currentPropertyId);
    const { toast, showToast, hideToast } = useToast();
    const [loading, setLoading] = useState(false);
    const [dataSource, setDataSource] = useState([]);
    const [paginateInfo, setPaginateInfo] = useState({
        page: 1, limit: 5, total: null
    })
    const [knowledgeDialog, setKnowledgeDialog] = useState(false);
    const [knowledgeEditDialog, setKnowledgeEditDialog] = useState(false);
    const [confirmDialog, setConfirmDialog] = useState(false);
    const [selectedSource, setSelectedSource] = useState(null);
    const [table, setTable] = useState(null);
    const [crawlLogDialog, setCrawlLogDialog] = useState(false);
    const [logUrl, setLogUrl] = useState(null); // Store all log URL when user click on view log button;





    const [revision, setRevision] = useState(0);
    const handleCompletion = useEffectEvent(({ id, status }) => {
        const source = dataSource.find(item => item._id === id);
        setRevision(value => value + 1);
        if (!source) return;
        setDataSource(rows => rows.map(row => row._id === id
            ? { ...row, is_crawled: status ? "crawled" : "failed" }
            : row));
        showToast({
            message: status ? source.name + " crawl completed successfully." : "Failed to crawl " + source.name + ". Please try again.",
            type: status ? "success" : "error"
        });
    });

    useEffect(() => {
        if (!propertyId || !token) return;
        const socket = io(import.meta.env.VITE_CRAWL_SOCKET_API_URL, {
            transports: ["websocket"],
            auth: { role: "crawl", propertyId, token }
        });
        socket.on("connect", () => setRevision(value => value + 1));
        socket.on("crawl_complete", event => handleCompletion(event));
        return () => { socket.disconnect(); };
    }, [propertyId, token]);

    // A short job can finish while the socket is reconnecting.
    const crawling = dataSource.some(source => source.is_crawled === "crawling");
    useEffect(() => {
        if (!crawling || loading) return;
        const timer = setTimeout(() => setRevision(value => value + 1), 10000);
        return () => clearTimeout(timer);
    }, [crawling, loading, revision]);

    // Get Knowledge Source;
    useEffect(() => {
        if (!propertyId) return;
        let active = true;
        (async () => {
            try {
                setLoading(true);
                const URL = `${import.meta.env.VITE_API_URL}/api/v1/knowledge-source/get-all?propertyId=${propertyId}&page=${paginateInfo.page}&limit=${paginateInfo.limit}`;
                const req = await fetch(URL, {
                    headers: {
                        "Content-Type": 'application/json',
                        "x-crawler": token
                    }
                })
                const res = await req.json();
                if (!active) return;
                if (req.status !== 200 || res.err) {
                    return showToast({ message: res.err, type: 'error' });
                }
                setDataSource(res.data);
                setPaginateInfo(prev => ({ ...prev, total: res.total, page: Math.min(prev.page, Math.max(1, Math.ceil(res.total / prev.limit))) }));
            } catch {
                if (!active) return;
                return showToast({ message: "Something went wrong", type: 'error' });
            } finally {
                if (active) setLoading(false)
            }
        })();
        return () => { active = false; };
    }, [paginateInfo.page, paginateInfo.limit, propertyId, token, revision, showToast])


    const deleteSource = async () => {
        try {
            setLoading(true);
            const URL = `${import.meta.env.VITE_API_URL}/api/v1/knowledge-source/delete`;
            const req = await fetch(URL, {
                method: 'DELETE',
                headers: {
                    "Content-Type": 'application/json',
                },
                body: JSON.stringify({
                    token,
                    type: selectedSource.type,
                    sourceId: selectedSource._id,
                    propertyId: propertyId
                })
            })
            const res = await req.json();
            if (req.status !== 200 || res.err) {
                return showToast({ message: res.err, type: 'error' });
            }

            setRevision(value => value + 1);

            return showToast({ message: res.msg, type: 'success' });

        } catch (err) {
            console.log(err)
            return showToast({ message: "Something went wrong", type: 'error' });
        } finally {
            setLoading(false);
        }
    }

    return (
        <>
            <ConfirmDialog
                status={confirmDialog}
                onClose={() => {
                    setConfirmDialog(false)
                }}
                onAction={(v) => {
                    if (v) {
                        deleteSource();
                    }

                    setConfirmDialog(false);
                    setSelectedSource(null);
                }}
            />
            <div className="h-screen w-full bg-background text-on-background flex fixed">
                <Sidebar activeTab={'datasource'} />
                <div className="content__body">
                    <Navbar />
                    <main>
                        <section className='w-full'>
                            <div className="flex justify-between items-center w-full">
                                <div>
                                    <div className='flex items-center gap-2'>
                                        <h1 className="text-xl font-bold text-on-surface tracking-tight font-sans">
                                            Data Source
                                        </h1>
                                        <div className='w-6.5 h-6.5 bg-blue-50 p-1 flex items-center justify-center rounded'>
                                            <BsDatabaseUp className='text-blue-500' size={20} />
                                        </div>
                                    </div>
                                    <p className='text-xs text-gray-500 mt-2'>
                                        {BRAND_NAME} uses the knowledge you add here to answer your customers' questions.
                                    </p>
                                </div>
                                <button
                                    onClick={() => setKnowledgeDialog(true)}
                                    className='bg-blue-600 hover:bg-blue-500 rounded text-white px-3 py-1.5 text-xs font-bold cursor-pointer flex items-center gap-1.5 w-37.5'>
                                    <IoMdAdd className='inline' size={20} />
                                    Add Knowledge
                                </button>
                            </div>
                        </section>
                        {
                            dataSource.length > 0 ? (
                                <motion.section
                                    initial={{ y: 20, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    transition={{
                                        duration: 0.4,
                                        ease: "easeOut",
                                    }}
                                    className='w-full flex flex-col md:flex-row items-stretch gap-3 text-xs mt-3'
                                >
                                    <div className='content__card conversation__table max-h-112.5 overflow-y-auto'>
                                        <div className="flex justify-end gap-2 mb-2">
                                            <DownloadTableExcel
                                                filename="data-source"
                                                sheet="Sheet1"
                                                currentTableRef={table}
                                            >
                                                <button className='export'>
                                                    <PiMicrosoftExcelLogo size={18} className='inline mr-1' />
                                                    Export Excel
                                                </button>
                                            </DownloadTableExcel>
                                        </div>
                                        <table className='w-full' ref={setTable}>
                                            <thead>
                                                <tr>
                                                    <td>Name</td>
                                                    <td>Source</td>
                                                    <td>Crawl Status</td>
                                                    <td>Verification</td>
                                                    <td>Last updated</td>
                                                    <td align='center'>View Log</td>
                                                    <td align='right'>Action</td>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {
                                                    dataSource.map((d) => {
                                                        return (
                                                            <tr key={d._id}>
                                                                <td>{d.name || "-"}</td>
                                                                <td>
                                                                    <span className='badge badge-blue'>{d.type}</span>
                                                                </td>
                                                                <td>
                                                                    <span className={d.is_crawled === "failed" ? "capitalize badge text-red-700" : "capitalize badge badge-green"}>{d.is_crawled}</span>
                                                                </td>
                                                                <td>
                                                                    {
                                                                        d.type === "website" ? (
                                                                            <span className='capitalize badge badge-green'>
                                                                                {d.is_verified ? "Verified" : "Pending"}
                                                                            </span>
                                                                        ) : ("--")
                                                                    }

                                                                </td>
                                                                <td>
                                                                    {moment(d.updatedAt || d.createdAt).format("DD-MM-YYYY h:mm A")}
                                                                </td>
                                                                <td align='center'>
                                                                    {
                                                                        d.type === "website" && d.is_crawled === "crawled" ? (
                                                                            <button
                                                                                onClick={() => {
                                                                                    setLogUrl(d.crawled_url);
                                                                                    setCrawlLogDialog(true);
                                                                                }}
                                                                                className='cursor-pointer w-6.25 h-6.25 rounded bg-blue-300 hover:bg-blue-300 text-white flex items-center justify-center'>
                                                                                <FaRegEye size={16} />
                                                                            </button>
                                                                        ) : ("--")
                                                                    }
                                                                </td>

                                                                {/* Action td */}
                                                                <td align='right'>
                                                                    <div className='w-full flex items-center justify-end gap-2'>
                                                                        {
                                                                            d.type === "website" && !d.is_verified && (
                                                                                <button
                                                                                    title='Verify Website'
                                                                                    className='cursor-pointer w-6.25 h-6.25 rounded bg-teal-500 hover:bg-teal-400 text-white flex items-center justify-center'
                                                                                    onClick={() => {
                                                                                        navigate("/data-source/verification", {
                                                                                            state: {
                                                                                                name: d.name,
                                                                                                id: d._id
                                                                                            }
                                                                                        })
                                                                                    }}
                                                                                >
                                                                                    <IoShieldCheckmarkOutline size={15} />
                                                                                </button>
                                                                            )
                                                                        }

                                                                        {
                                                                            ((d.type === "website" && d.is_verified)) && (
                                                                                <button
                                                                                    title='Crawl'
                                                                                    className='cursor-pointer w-auto px-1 h-6.25 rounded bg-indigo-500
                                                                                    hover:bg-indigo-400 text-white flex items-center justify-center'
                                                                                    onClick={() => navigate("/crawl", {
                                                                                        state: {
                                                                                            propertyId: propertyId,
                                                                                            sourceId: d._id,
                                                                                            name: d.name,
                                                                                            watching: d.is_crawled === "crawling",
                                                                                        }
                                                                                    })}
                                                                                >
                                                                                    <span>{d.is_crawled ? "Crawl" : "Crawling"}</span>
                                                                                    <TfiReload
                                                                                        size={14}
                                                                                        className={`${d.is_crawled === "crawling" && "spin-icon"} ml-1`}
                                                                                    />
                                                                                </button>
                                                                            )
                                                                        }

                                                                        <button
                                                                            title='Delete Source'
                                                                            disabled={d.is_crawled === 'crawling'}
                                                                            className='cursor-pointer w-6.25 h-6.25 rounded
                                                                            bg-red-500 hover:bg-red-400 text-white flex items-center justify-center'
                                                                            onClick={() => {
                                                                                setConfirmDialog(true);
                                                                                setSelectedSource(d)
                                                                            }}
                                                                        >
                                                                            <FaRegTrashAlt size={15} />
                                                                        </button>

                                                                        <button
                                                                            title='Edit Source'
                                                                            className='cursor-pointer w-6.25 h-6.25 rounded
                                                                            bg-blue-500 hover:bg-blue-400 text-white flex items-center justify-center'
                                                                            onClick={() => {
                                                                                setKnowledgeEditDialog(true);
                                                                                setSelectedSource(d)
                                                                            }}
                                                                        >
                                                                            <BiEdit size={15} />
                                                                        </button>
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        )
                                                    })
                                                }
                                            </tbody>
                                        </table>

                                        <div className='mt-3 flex items-center justify-between'>
                                            <select className='page__limit' value={paginateInfo.limit}
                                                onChange={(e) => {
                                                    setPaginateInfo({
                                                        ...paginateInfo,
                                                        page: 1, limit: Number(e.target.value)
                                                    })
                                                }}
                                            >
                                                {pageLimit.map(p => {
                                                    return <option key={p} value={p}>{p}</option>
                                                })}
                                            </select>

                                            <Pagination
                                                activePage={Number(paginateInfo.page)}
                                                dataLimit={Number(paginateInfo.limit)}
                                                totalData={Number(paginateInfo.total)}
                                                setActivePage={(p) => {
                                                    setPaginateInfo({
                                                        ...paginateInfo,
                                                        page: p
                                                    })
                                                }}
                                            />
                                        </div>
                                    </div>

                                </motion.section>
                            ) : (
                                <section className='section__card'>
                                    <img src={NoData} className='h-80 mx-auto' />
                                </section>
                            )
                        }
                    </main>
                </div>
            </div>


            {/* ================================= [All Dialog Here] ======================== */}
            {/* ============================================================================ */}
            <KnowledgeDialog
                open={knowledgeDialog}
                setOpen={(v) => setKnowledgeDialog(v)}
                getData={() => {
                    setPaginateInfo(prev => ({ ...prev, page: 1 }));
                    setRevision(value => value + 1);
                }}
            />
            <KnowledgeEditDialog
                open={knowledgeEditDialog}
                setOpen={(v) => {
                    setKnowledgeEditDialog(v)
                    setSelectedSource(null);
                }}
                defaultData={selectedSource}
            />
            <ViewCrawlLogDialog
                open={crawlLogDialog}
                data={logUrl}
                setOpen={(v) => {
                    if (v === false) {
                        setCrawlLogDialog(false);
                        setLogUrl(null);
                    }
                }}
            />
            <Toast
                message={toast.message}
                type={toast.type}
                isVisible={toast.isVisible}
                onClose={hideToast}
            />
        </>
    )
}

export default DataSource;
