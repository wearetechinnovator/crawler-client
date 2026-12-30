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
import { LuTrash } from "react-icons/lu";
import { IoMdAdd } from "react-icons/io";
import { GoQuestion } from "react-icons/go";


const MasterSearch = () => {
    const navigate = useNavigate();
    const token = Cookies.get("crawlid");
    const propertyId = useSelector(state => state.property.currentPropertyId);
    const { toast, showToast, hideToast } = useToast();
    const [loading, setLoading] = useState(false)
    const [searchConfig, setSearchConfig] = useState({
        is_master_search_enable: null, trigger_class: '', default_search_field_class: '',
        is_floating_searach: false, window_type: 'full',
    })
    const [suggestQuestionArr, setSuggestQuestionArr] = useState([]);


    // Get configuration;
    useEffect(() => {
        if (!propertyId) return;
        let cancelled = false;

        (async () => {
            try {
                const URL = `${import.meta.env.VITE_API_URL}/api/v1/master-search/${propertyId}`;
                const req = await fetch(URL, { headers: { "x-crawler": token } })
                const res = await req.json();
                if (cancelled) return;

                if (req.status !== 200 && req.status !== 404) {
                    return showToast({ message: res.err, type: 'error' });
                }

                if (req.status === 404) {
                    setSuggestQuestionArr([]);
                } else {
                    const data = res.data;
                    setSuggestQuestionArr(Array.isArray(data.suggest_questions) ? data.suggest_questions : []);
                    setSearchConfig({
                        is_master_search_enable: data.is_master_search_enable,
                        trigger_class: data.trigger_class ?? '',
                        default_search_field_class: data.default_search_field_class ?? '',
                        is_floating_searach: data.is_floating_searach,
                        window_type: data.window_type ?? 'full'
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
        return () => { cancelled = true; };
    }, [propertyId, token, showToast])


    const toggleSearch = async (enabled) => {
        const previous = searchConfig.is_master_search_enable;
        setSearchConfig(prev => ({ ...prev, is_master_search_enable: enabled }));
        setLoading(true);
        try {
            const req = await fetch(`${import.meta.env.VITE_API_URL}/api/v1/master-search`, {
                method: 'POST',
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token, property_id: propertyId, is_master_search_enable: enabled })
            });
            if (!req.ok) throw new Error((await req.json()).err);
        } catch (error) {
            setSearchConfig(prev => ({ ...prev, is_master_search_enable: previous }));
            showToast({ message: error.message || "Could not update search settings", type: 'error' });
        } finally {
            setLoading(false);
        }
    }


    const handleSaveConfig = async () => {
        const triggerClass = searchConfig.trigger_class.trim();
        const fieldClass = searchConfig.default_search_field_class.trim();
        if ([triggerClass, fieldClass].some(name => name && !/^\.?[^.#\s]+$/.test(name))) {
            return showToast({ message: 'Enter one class per field, such as search-button.', type: 'error' });
        }
        const classes = {
            trigger_class: triggerClass.replace(/^\./, ''),
            default_search_field_class: fieldClass.replace(/^\./, ''),
        };
        try {
            setLoading(true);
            const URL = `${import.meta.env.VITE_API_URL}/api/v1/master-search`;
            const req = await fetch(URL, {
                method: 'PATCH',
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    token, property_id: propertyId,
                    ...classes,
                    is_floating_searach: searchConfig.is_floating_searach,
                    window_type: searchConfig.window_type,
                    suggest_questions: suggestQuestionArr.map(q => q.trim()).filter(Boolean)
                })
            })
            const res = await req.json();

            if (req.status !== 200) {
                return showToast({ message: res.err, type: 'error' });
            }

            setSearchConfig(prev => ({ ...prev, ...classes }));
            return showToast({ message: res.msg, type: 'success' });

        } catch {
            return showToast({ message: "Something went wrong", type: 'error' });
        } finally {
            setLoading(false);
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
                            <div className="w-full flex items-center justify-between border-b pb-2">
                                <div className='flex items-center gap-2'>
                                    <div className='w-7 h-7 bg-blue-50 p-1 flex items-center justify-center rounded'>
                                        <RiInformation2Fill className='text-blue-500' size={16} />
                                    </div>
                                    <p className='text-sm font-semibold'>Search Configuration</p>
                                </div>

                                <div inert={loading || !propertyId}>
                                    <MySwitch value={searchConfig.is_master_search_enable} onChange={toggleSearch} />
                                </div>
                            </div>

                            {/* Configuration form */}
                            {
                                searchConfig.is_master_search_enable && (
                                    <div className="w-full mt-6 text-sm">
                                        <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                            <label>
                                                <span className="text-[13px]">Trigger element class</span>
                                                <input type="text"
                                                    placeholder="search-button"
                                                    className="p-2 rounded border w-full focus:outline-blue-500"
                                                    value={searchConfig.trigger_class}
                                                    onChange={(e) => setSearchConfig({ ...searchConfig, trigger_class: e.target.value })}
                                                />
                                                <span className="text-xs text-on-surface-variant">Click any element with this class to open search.</span>
                                            </label>

                                            <label>
                                                <span className="text-[13px]">Default search field class</span>
                                                <input type="text"
                                                    placeholder="search-input"
                                                    className="p-2 rounded border w-full focus:outline-blue-500"
                                                    value={searchConfig.default_search_field_class}
                                                    onChange={(e) => setSearchConfig({ ...searchConfig, default_search_field_class: e.target.value })}
                                                />
                                                <span className="text-xs text-on-surface-variant">Optional. Group the input and trigger in the same form or container.</span>
                                            </label>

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

                                            <div className="w-full flex-1">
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

                                        <div className="bg-gray-50 p-4 px-8 border border-gray-100 rounded mt-3">
                                            <div className="w-full flex justify-between">
                                                <p className="text-[13px] font-semibold ">
                                                    <GoQuestion className="inline text-blue-600 mr-1" size={18} />
                                                    Suggested questions
                                                </p>
                                                <button
                                                    onClick={() => setSuggestQuestionArr(prev => [...prev, ""])}
                                                    className="bg-blue-500 hover:bg-blue-600
                                                    text-white rounded px-2 py-1 cursor-pointer"
                                                >
                                                    <IoMdAdd className="inline" size={18} />
                                                    Add More
                                                </button>
                                            </div>

                                            <div className="mt-4 flex flex-col gap-3">
                                                {
                                                    suggestQuestionArr.map((question, i) => {
                                                        return (
                                                            <div className="flex items-center gap-4" key={i}>
                                                                <input type="text"
                                                                    placeholder="Enter your question"
                                                                    value={question}
                                                                    onChange={e => {
                                                                        const text = e.target.value;
                                                                        setSuggestQuestionArr(prev => prev.map((q, idx) => idx === i ? text : q));
                                                                    }}
                                                                    className="bg-white p-2 w-full border rounded flex items-center justify-between outline-none"
                                                                />
                                                                <button
                                                                    aria-label={`Delete question ${i + 1}`}
                                                                    onClick={() => setSuggestQuestionArr(prev => prev.filter((_, idx) => idx !== i))}
                                                                    className="w-[32px] h-[32px] border border-red-500 text-red-500 
                                                                    grid place-items-center rounded cursor-pointer">
                                                                    <LuTrash size={18} />
                                                                </button>
                                                            </div>
                                                        )
                                                    })
                                                }
                                            </div>
                                        </div>


                                        <div className="w-full flex items-center justify-end gap-2 mt-6">
                                            <button
                                                className='text-xs px-3 py-2 rounded bg-teal-400 hover:bg-teal-500 text-white cursor-pointer'
                                                onClick={() => navigate(-1)}
                                            >
                                                <IoArrowBackOutline className='inline' size={16} /> Back
                                            </button>
                                            <button
                                                className='flex items-center gap-1 text-xs px-3 py-2 rounded bg-blue-500 hover:bg-blue-600 text-white cursor-pointer'
                                                onClick={handleSaveConfig}
                                                disabled={loading}
                                            >
                                                {loading ? <Loading /> : <FaRegSave size={16} />}
                                                Save Settings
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
