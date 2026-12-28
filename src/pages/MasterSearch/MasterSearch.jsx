import MySwitch from "@/components/MySwitch";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import Toast from "@/components/Toast";
import useToast from "@/hooks/useToast";
import { useEffect, useState } from "react";
import { RiInformation2Fill } from "react-icons/ri";
import Cookies from 'js-cookie';
import { useSelector } from "react-redux";
import { IoArrowBackOutline } from "react-icons/io5";
import { FaRegSave } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import Loading from '../../components/Loading'


const MasterSearch = () => {
    const navigate = useNavigate();
    const token = Cookies.get("crawlid");
    const propertyId = useSelector(state => state.property.currentPropertyId);
    const { toast, showToast, hideToast } = useToast();
    const [loading, setLoading] = useState(false)
    const [searchConfig, setSearchConfig] = useState({
        is_master_search_enable: null, trigger_id: '', default_search_field_id: '',
        is_floating_searach: '', window_type: 'full'
    })


    // Get configuration;
    useEffect(() => {
        if (!propertyId) return;

        (async () => {
            try {
                const URL = `${import.meta.env.VITE_API_URL}/api/v1/master-search/${propertyId}`;
                const req = await fetch(URL, { headers: { "x-crawler": token } })
                const res = await req.json();

                if (req.status !== 200 && req.status !== 404) {
                    return showToast({ message: res.err, type: 'error' });
                }

                if (req.status === 200) {
                    const data = res.data;
                    setSearchConfig({
                        is_master_search_enable: data.is_master_search_enable,
                        trigger_id: data.trigger_id,
                        default_search_field_id: data.default_search_field_id,
                        is_floating_searach: data.is_floating_searach,
                        window_type: data.window_type,
                    })
                }
            } catch (err) {
                console.log(err)
                return showToast({
                    message: "Something went wrong, Configuration not fetched!",
                    type: 'error'
                });
            }
        })()
    }, [propertyId])


    // Handle master search enable or disable;
    useEffect(() => {
        if (
            searchConfig.is_master_search_enable === null ||
            searchConfig.is_master_search_enable === undefined
        ) return;

        (async () => {
            try {
                const URL = `${import.meta.env.VITE_API_URL}/api/v1/master-search`;
                const req = await fetch(URL, {
                    method: 'POST',
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        token, property_id: propertyId,
                        is_master_search_enable: searchConfig.is_master_search_enable
                    })
                })
                const res = await req.json();

                if (req.status !== 200) {
                    return showToast({ message: res.err, type: 'error' });
                }

            } catch (err) {
                return showToast({ message: "Something went wrong", type: 'error' });
            }
        })()
    }, [searchConfig.is_master_search_enable])


    const handleSaveConfig = async () => {
        try {
            const URL = `${import.meta.env.VITE_API_URL}/api/v1/master-search`;
            const req = await fetch(URL, {
                method: 'PATCH',
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    token, property_id: propertyId,
                    trigger_id: searchConfig.trigger_id,
                    default_search_field_id: searchConfig.default_search_field_id,
                    is_floating_searach: searchConfig.is_floating_searach,
                    window_type: searchConfig.window
                })
            })
            const res = await req.json();

            if (req.status !== 200) {
                return showToast({ message: res.err, type: 'error' });
            }

            return showToast({ message: res.msg, type: 'error' });

        } catch (err) {
            return showToast({ message: "Something went wrong", type: 'error' });
        }
    }


    return (
        <div className="h-screen w-full bg-background text-on-background flex fixed">
            <div className="flex shrink-0 max-sm:w-16 max-sm:z-60">
                <Sidebar activeTab="aiMasterSearch" startCollapsed={window.matchMedia('(width < 40rem)').matches} />
            </div>

            <div className="content__body min-w-0 create-property">
                <Navbar />
                <main className="min-h-0! flex-1 p-0!">
                    <div className="flex min-h-full shrink-0 flex-col gap-6 bg-slate-50 p-3 sm:p-6 motion-safe:animate-in motion-safe:fade-in duration-300">
                        <div className="w-full flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div>
                                <h1 className="text-xl font-bold text-on-surface tracking-tight">
                                    AI Master Search
                                </h1>
                                <p className="text-[12px] text-on-surface-variant mt-0.5 opacity-80">
                                    Deliver AI-powered website search with relevant page titles, links, and content previews from your crawled data.
                                </p>
                            </div>
                        </div>


                        <section className="content__card">
                            <div className="w-full flex items-center justify-between">
                                <div className='flex items-center gap-2'>
                                    <div className='w-7 h-7 bg-blue-50 p-1 flex items-center justify-center rounded'>
                                        <RiInformation2Fill className='text-blue-500' size={16} />
                                    </div>
                                    <p className='text-sm font-semibold'>Search Configuration</p>
                                </div>

                                <MySwitch
                                    value={searchConfig.is_master_search_enable}
                                    onChange={(v) => {
                                        setSearchConfig({ ...searchConfig, is_master_search_enable: v })
                                    }}
                                />
                            </div>

                            {/* Configuration form */}
                            {
                                searchConfig.is_master_search_enable && (
                                    <div className="w-full mt-4 text-sm">
                                        <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                            <div>
                                                <p className="text-[13px]">Trigger element ID</p>
                                                <input type="text"
                                                    placeholder="Enter trigger id"
                                                    className="outline-none p-2 rounded border w-full"
                                                    value={searchConfig.trigger_id}
                                                    onChange={(e) => setSearchConfig({ ...searchConfig, trigger_id: e.target.value })}
                                                />
                                            </div>

                                            <div>
                                                <p className="text-[13px]">Default Search field ID</p>
                                                <input type="text"
                                                    placeholder="Enter Serach field id"
                                                    className="outline-none p-2 rounded border w-full"
                                                    value={searchConfig.default_search_field_id}
                                                    onChange={(e) => setSearchConfig({ ...searchConfig, default_search_field_id: e.target.value })}
                                                />
                                            </div>

                                            <div>
                                                <p className="text-[13px]">Floating Search icon</p>
                                                <div className="p-2 w-full border rounded flex items-center justify-between cursor-pointer"
                                                    onClick={() => {
                                                        setSearchConfig({ ...searchConfig, is_floating_searach: !searchConfig.is_floating_searach })
                                                    }}
                                                >
                                                    <p>{searchConfig.is_floating_searach ? "ON" : "Off"}</p>
                                                    <MySwitch value={searchConfig.is_floating_searach} />
                                                </div>
                                            </div>

                                            <div>
                                                <p className="text-[13px]">Window Type</p>
                                                <select className="p-2 w-full border rounded 
                                                    flex items-center justify-between outline-none"
                                                    value={searchConfig.window_type}
                                                    onChange={(e) => setSearchConfig({ ...searchConfig, window_type: e.target.value })}
                                                >
                                                    <option value="full">Full Screen</option>
                                                    <option value="small">Small Window</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div className="w-full flex items-center justify-end gap-2 mt-4">
                                            <button
                                                className='text-xs px-3 py-2 rounded bg-teal-400 hover:bg-teal-300 text-white cursor-pointer'
                                                onClick={() => navigate(-1)}
                                            >
                                                <IoArrowBackOutline className='inline mr-1' size={16} /> Back
                                            </button>
                                            <button
                                                className='flex items-center gap-1 text-xs px-3 py-2 rounded bg-blue-500 hover:bg-blue-400 text-white cursor-pointer'
                                                onClick={handleSaveConfig}
                                                disabled={loading}
                                            >
                                                {loading ? <Loading /> : <FaRegSave size={16} />}
                                                Save Webhook
                                            </button>
                                        </div>
                                    </div>
                                )
                            }

                        </section>

                    </div>
                </main>
            </div>
            <Toast
                message={toast.message}
                type={toast.type}
                isVisible={toast.isVisible}
                onClose={hideToast}
            />
        </div>
    )
}

export default MasterSearch;