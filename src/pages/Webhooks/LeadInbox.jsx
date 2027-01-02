import Navbar from "@/components/Navbar"
import Sidebar from "@/components/Sidebar"
import { FaLink } from "react-icons/fa6"
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import useToast from "@/hooks/useToast";
import Toast from "@/components/Toast";
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import Cookies from 'js-cookie';

const LeadInbox = () => {
    const token = Cookies.get("crawlid");
    const { id } = useParams();
    const propertyId = useSelector(state => state.property.currentPropertyId);
    const { toast, showToast, hideToast } = useToast();
    const [leads, setLeads] = useState([]);
    const [tabelName, setTableName] = useState('');
    const [totalLeads, setTotalLeads] = useState(null);
    const [tableHeader, setTableHeaders] = useState([]);
    const [tableData, setTableData] = useState([]);


    // Get Leads
    useEffect(() => {
        if (!id || !propertyId) return;
        (async () => {
            try {
                const URL = `${import.meta.env.VITE_API_URL}/api/v1/web-hook/get-leads`;
                const req = await fetch(URL, {
                    method: 'POST',
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        property_id: propertyId,
                        webhook_id: id,
                        token
                    })
                })
                const res = await req.json();

                if (req.status !== 200) {
                    return showToast({ message: res.err, type: "error" })
                }

                // Set table name;
                const data = res?.data;
                if (data?.length === 0) return;

                setTotalLeads(res.total_leads);
                setTableName(data[0].webhook_id.webhook_name)

                // Restructure the data;
                data.forEach((l, i) => {
                    const leads = JSON.parse(l.lead_data);
                    const values = Object.values(leads);

                    setTableData(pv => [...pv, values]);

                    // Get table header;
                    if (i === 0) {
                        const headers = Object.keys(leads).map(h =>
                            h.replace(/_/g, " ").replace(/\b\w/g, char => char.toUpperCase())
                        );

                        setTableHeaders(headers);
                    }
                })
            } catch (err) {
                return showToast({ message: "Something went wrong!", type: "error" })
            }
        })()
    }, [id, propertyId])


    return (
        <>
            <div className="h-screen w-full bg-background text-on-background flex fixed">
                <Sidebar activeTab={'webhooks'} />
                <div className="content__body">
                    <Navbar />
                    <main>
                        <section className='w-full'>
                            <div className="flex justify-between items-center w-full">
                                <div>
                                    <div className='flex items-center gap-2'>
                                        <h1 className="text-xl font-bold text-on-surface tracking-tight font-sans">
                                            Lead Inbox
                                        </h1>
                                        <div className=' w-6.5 h-6.5 bg-blue-50 p-1 flex items-center justify-center rounded'>
                                            <FaLink className='text-blue-500' size={20} />
                                        </div>
                                    </div>
                                    <p className='text-xs text-gray-500 mt-2'>
                                        View leads collected directly through your chatbot.
                                        Do you like this personality?
                                    </p>
                                </div>
                            </div>
                        </section>

                        {/* ======================[Lead Table]===================== */}
                        {/* ======================================================= */}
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
                                <h1 className="font-bold text-[16px] mb-2">{tabelName}</h1>

                                <table className='w-full'>
                                    <thead>
                                        <tr>
                                            {tableHeader.map((th, i) => {
                                                return <td key={i}>{th}</td>
                                            })}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {tableData.map((th, i) => {
                                            return (
                                                <tr key={i}>
                                                    <td></td>
                                                </tr>
                                            )
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </motion.section>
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

export default LeadInbox