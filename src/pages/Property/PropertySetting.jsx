import Loader from '@/components/Loading';
import React, { useEffect, useRef, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import { useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import useToast from '../../hooks/useToast';
import Toast from '../../components/Toast';
import Cookies from 'js-cookie';
import { useDispatch } from 'react-redux';
import { clearAll, add, addCurrentPropertyId } from '../../store/propertySlice';
import { deleteCustomEqualizer, delProperty, getCustomEqualizer, getPropertySetting, saveCustomEqualizer, updateProperty, updatePropertySetting } from '@/api/property';
import { motion } from "motion/react"
import { businessTypes } from '@/helper/constants';
import { FaTrash, FaUser } from "react-icons/fa6";
import { PiStarFour } from "react-icons/pi";
import { CiViewTimeline } from "react-icons/ci";
import { MdLanguage } from "react-icons/md";
import { IoShieldCheckmarkOutline } from 'react-icons/io5';
import { TbPrompt } from "react-icons/tb";
import { AiTwotoneNotification } from "react-icons/ai";

import MySwitch from '@/components/MySwitch';
import EditPromptDialog from '@/components/EditPromptDialog';
import TransferOwnership from './TransferOwnership.jsx';


const PRESERVE_EQUALIZER = [
    { "balance_assistant": "Balanced Assistant" },
    { "friendly_guide": "Friendly Guide" },
    { "professional_expart": "Professional Expert" },
    { "customer_support": "Customer Support" },
    { "deep_expert": "Deep Expert" },
    { "sales_assitant": "Sales Assistant" },
    { "knowledge_base_assistant": "Knowledge Base Assistant" },
    { "custom": "Custom" }
]

const PropertySetting = () => {
    const token = Cookies.get("crawlid");
    const { id } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [loading, setLoading] = useState(false);
    const { toast, showToast, hideToast } = useToast();
    const allProperty = useSelector((state) => state.property.properties);
    const property = useSelector((state) => state.property.properties.find(
        (p) => p._id.toString() === id.toString()
    ));
    const [propertyData, setPropertyData] = useState({
        name: '', business_type: '', custom_type: '',
        property_phone: '', property_whatsapp: '', property_email: ''
    });
    const [propertySetting, setPropertySetting] = useState({
        behaves_with_human: 'helpful_assistant', response_creativity: 'balanced', response_length: 'detailed',
        language: 'auto', knowledge_strictness: true, custom_system_prompt: '',
        tone_of_voice: 'professional', behavior_equalizer: 'professional_expart'
    })
    const dialogRef = useRef(null);
    const [confirmationText, setConfirmationText] = useState('');
    const [isDelete, setIsDelete] = useState(false);
    const [editPromptDialog, setEditPromptDialog] = useState(false);
    const saves = useRef(Promise.resolve());
    const [customEqualizerName, setCustomEqualizerName] = useState('');
    const [customEqualizers, setCustomEqualizers] = useState(null);
    const [savingEqualizer, setSavingEqualizer] = useState(false);
    const propertyId = property?._id;
    const customEqualizerList = customEqualizers?.propertyId === propertyId ? customEqualizers?.list : null;
    const latestSettings = useRef(null);
    const [isCustomEqualizer, setIsCustomEqualizer] = useState(false);



    useEffect(() => {
        latestSettings.current = { propertyId, propertySetting };
    }, [propertyId, propertySetting]);

    // Set Property Data (LIKE: name, type etc.)
    useEffect(() => {
        if (property) {
            setPropertyData({
                name: property.name,
                business_type: property.business_type,
                custom_type: property.custom_type,
                property_phone: property.property_phone,
                property_whatsapp: property.property_whatsapp,
                property_email: property.property_email
            })
        }

    }, [property])

    // Serialize edits so slower requests cannot overwrite more recent settings.
    const savePropertySetting = next => {
        if (!property) return;
        setPropertySetting(next);
        saves.current = saves.current.then(async () => {
            const { res, status } = await updatePropertySetting(property._id, next);
            if (status !== 200) throw new Error(res.err || "Settings could not be saved.");
            showToast({ message: "Settings saved.", type: "success" });
            return true;
        }).catch(error => {
            showToast({ message: error.message, type: "error" });
            return false;
        });
        return saves.current;
    };

    // Get Property Setting.
    useEffect(() => {
        if (!property) return;
        let active = true;
        (async () => {
            try {
                const { res, status } = await getPropertySetting(property._id);
                if (!active) return;
                if (status !== 200) {
                    return showToast({ message: res.err, type: 'error' });
                }
                setPropertySetting(res.data);
            } catch (err) {
                return showToast({ message: 'Something went wrong', type: 'error' })
            }
        })();
        return () => { active = false; };
    }, [property, showToast])

    // Get custom equalizers for the current property.
    useEffect(() => {
        if (!propertyId) return;
        let active = true;

        (async () => {
            try {
                const { res, status } = await getCustomEqualizer(propertyId);
                if (!active) return;
                if (status !== 200) throw new Error(res.err);

                setCustomEqualizers({ propertyId, list: res.data });
            } catch (error) {
                if (!active) return;
                setCustomEqualizers({ propertyId, list: [] });
                showToast({ message: error.message || 'Could not load equalizers', type: 'error' });
            }
        })();

        return () => { active = false; };
    }, [propertyId, showToast]);

    const updateSetting = async () => {
        try {
            setLoading(true);
            const { res, status } = await updateProperty(propertyData, id);
            if (status !== 200) {
                return showToast({ message: res.err, type: 'error' });
            }

            showToast({ message: res.msg, type: 'success' });

            window.location.reload();
        } catch (error) {
            return showToast({ message: 'Something went wrong', type: 'error' });
        } finally {
            setLoading(false);
        }
    }

    const deleteProperty = async () => {
        try {
            const { res, status } = await delProperty(id);
            if (status !== 200) {
                return showToast({ message: res.err, type: 'error' });
            }

            // If property length 1 mean current is deleted;
            if (allProperty.length <= 1) {
                dispatch(clearAll());
                window.localStorage.removeItem('current-prop');
                navigate("/create-property");
            } else {
                const remaining = allProperty.filter(p => p._id !== id);
                const previous = localStorage.getItem("current-prop");
                const selected = remaining.find(p => p._id === previous) || remaining[0];
                dispatch(add(remaining));
                dispatch(addCurrentPropertyId(selected._id));
                localStorage.setItem("current-prop", selected._id);
                navigate(-1);
            }

        } catch (error) {
            return showToast({ message: 'Something went wrong', type: 'error' });
        } finally {
            setLoading(false);
        }
    }

    const aiBehaviorEqualizer = (e) => {
        const value = e.target.value;

        setIsCustomEqualizer(pv => {
            return customEqualizerList.find(e => e._id === value);
        })

        switch (value) {
            case "balance_assistant":
                savePropertySetting({
                    ...propertySetting,
                    behaves_with_human: "helpful_assistant",
                    response_creativity: "balanced",
                    response_length: "detailed",

                    behavior_equalizer: value
                });
                break;
            case "friendly_guide":
                savePropertySetting({
                    ...propertySetting,
                    behaves_with_human: "friendly_advisor",
                    response_creativity: "balanced",
                    response_length: "medium",

                    behavior_equalizer: value
                });
                break;
            case "professional_expart":
                savePropertySetting({
                    ...propertySetting,
                    behaves_with_human: "professional_consultant",
                    response_creativity: "precise",
                    response_length: "detailed",

                    behavior_equalizer: value
                });
                break;
            case "customer_support":
                savePropertySetting({
                    ...propertySetting,
                    behaves_with_human: "customer_support_agent",
                    response_creativity: "precise",
                    response_length: "medium",

                    behavior_equalizer: value
                });
                break;
            case "deep_expert":
                savePropertySetting({
                    ...propertySetting,
                    behaves_with_human: "expert_specialist",
                    response_creativity: "balanced",
                    response_length: "very_detailed",

                    behavior_equalizer: value
                });
                break;
            case "sales_assitant":
                savePropertySetting({
                    ...propertySetting,
                    behaves_with_human: "sales_assistant",
                    response_creativity: "creative",
                    response_length: "medium",

                    behavior_equalizer: value
                });
                break;
            case "knowledge_base_assistant":
                savePropertySetting({
                    ...propertySetting,
                    behaves_with_human: "strict_knowledge_assistant",
                    response_creativity: "precise",
                    response_length: "detailed",

                    behavior_equalizer: value
                });
                break;
            case "custom":
                savePropertySetting({
                    ...propertySetting,
                    behavior_equalizer: value
                });
                break;
            default: {
                const equalizer = customEqualizerList?.find(item => item._id === value);
                if (!equalizer) return;
                savePropertySetting({
                    ...propertySetting,
                    behaves_with_human: equalizer.behaves_with_human,
                    response_creativity: equalizer.response_creativity,
                    response_length: equalizer.response_length,
                    behavior_equalizer: equalizer._id
                });
            }
        }
    }

    const handleSaveCustomEqualizer = async () => {
        if (!customEqualizerList || savingEqualizer) return;
        const name = customEqualizerName.trim();
        if (!name) {
            return showToast({ message: 'Please enter your custom equalizer name', type: 'error' });
        }

        try {
            setSavingEqualizer(true);
            const { res, status } = await saveCustomEqualizer({
                propertyId,
                equalizer_name: name,
                behaves_with_human: propertySetting.behaves_with_human,
                response_creativity: propertySetting.response_creativity,
                response_length: propertySetting.response_length
            });
            if (status !== 200) {
                return showToast({ message: res.err, type: 'error' });
            }

            setCustomEqualizers(current => current?.propertyId === propertyId
                ? { propertyId, list: [...current.list, res.data] }
                : current);
            if (latestSettings.current.propertyId !== propertyId) return;
            setCustomEqualizerName('');

            // Keep any edits made while the preset was being saved.
            const current = latestSettings.current.propertySetting;
            if (current.behavior_equalizer !== 'custom'
                || current.behaves_with_human !== res.data.behaves_with_human
                || current.response_creativity !== res.data.response_creativity
                || current.response_length !== res.data.response_length) {
                return showToast({ message: res.msg, type: 'success' });
            }

            const applied = await savePropertySetting({ ...current, behavior_equalizer: res.data._id });

            if (!applied) {
                setPropertySetting(prev => prev.behavior_equalizer === res.data._id ? current : prev);
                showToast({ message: 'Equalizer saved, but could not be applied.', type: 'error' });
            }

        } catch {
            showToast({ message: 'Could not save equalizer', type: 'error' });
        } finally {
            setSavingEqualizer(false);
        }
    }

    const handleDeleteCustomEqualizer = async () => {
        try {
            const { res, status } = await deleteCustomEqualizer({
                propertyId,
                id: isCustomEqualizer?._id
            });

            if (status !== 200) {
                return showToast({ message: res.err, type: 'error' });
            }

            document.location.reload();

        } catch (err) {
            showToast({ message: 'Could not save equalizer', type: 'error' });
        }
    }

    return (
        <>
            <div className="h-screen w-full bg-background text-on-background flex fixed">
                <Sidebar activeTab={'properties'} />
                <div className="content__body">
                    <Navbar />
                    <main>
                        <section className='w-full'>
                            <h1 className='text-lg font-bold'>Property Setting</h1>
                            <p className='text-gray-600 text-sm'>
                                Manage your digital assets, verification methods, and property lifecycle.
                            </p>
                        </section>

                        {/* General Setting */}
                        <section className='mt-4 w-full rounded-md border border-gray-100 bg-white shadow'>
                            <p className='p-4 font-semibold'>General Settings</p>
                            <hr className='text-gray-200' />
                            <div className='w-full flex flex-col md:flex-row'>
                                <div className='p-4 w-full'>
                                    <label htmlFor="propertyName" className='uppercase text-xs text-gray-500'>
                                        Property Name
                                    </label>
                                    <input
                                        id='propertyName'
                                        type="text"
                                        className='border border-gray-300 rounded w-full outline-none p-2 text-xs'
                                        value={propertyData.name}
                                        onChange={(e) => {
                                            setPropertyData({ ...propertyData, name: e.target.value })
                                        }}
                                    />
                                </div>
                                <div className='p-4 w-full'>
                                    <label htmlFor="propertyName" className='uppercase text-xs text-gray-500'>
                                        Business Type
                                    </label>
                                    <select
                                        value={propertyData.business_type}
                                        onChange={(e) => setPropertyData({ ...propertyData, business_type: e.target.value })}
                                        className="border border-gray-300 rounded w-full outline-none p-2 text-xs"
                                    >
                                        <option value="">Select</option>
                                        {
                                            businessTypes.map((b, i) => {
                                                return (
                                                    <option key={i}>{b}</option>
                                                )
                                            })
                                        }
                                    </select>
                                </div>
                                {
                                    propertyData.business_type === "Other" && (
                                        <div className='p-4 w-full'>
                                            <label htmlFor="propertyName" className='uppercase text-xs text-gray-500'>
                                                Enter BUSINESS TYPE
                                            </label>
                                            <input
                                                id='propertyName'
                                                type="text"
                                                className='border border-gray-300 rounded w-full outline-none p-2 text-xs'
                                                value={propertyData.custom_type}
                                                onChange={(e) => {
                                                    setPropertyData({ ...propertyData, custom_type: e.target.value })
                                                }}
                                            />
                                        </div>
                                    )
                                }
                            </div>

                            <div className='w-full flex flex-col md:flex-row'>
                                <div className='p-4 w-full'>
                                    <label htmlFor="propertyPhone" className='uppercase text-xs text-gray-500'>
                                        BUSINESS Phone
                                    </label>
                                    <input
                                        id='propertyPhone'
                                        type="text"
                                        className='border border-gray-300 rounded w-full outline-none p-2 text-xs'
                                        value={propertyData.property_phone}
                                        onChange={(e) => {
                                            setPropertyData({ ...propertyData, property_phone: e.target.value })
                                        }}
                                    />
                                </div>

                                <div className='p-4 w-full'>
                                    <label htmlFor="propertyWhatsapp" className='uppercase text-xs text-gray-500'>
                                        BUSINESS Whatsapp Number
                                    </label>
                                    <input
                                        id='propertyWhatsapp'
                                        type="text"
                                        className='border border-gray-300 rounded w-full outline-none p-2 text-xs'
                                        value={propertyData.property_whatsapp}
                                        onChange={(e) => {
                                            setPropertyData({ ...propertyData, property_whatsapp: e.target.value })
                                        }}
                                    />
                                </div>
                                <div className='p-4 w-full'>
                                    <label htmlFor="propertyEmail" className='uppercase text-xs text-gray-500'>
                                        BUSINESS Email
                                    </label>
                                    <input
                                        id='propertyEmail'
                                        type="text"
                                        className='border border-gray-300 rounded w-full outline-none p-2 text-xs'
                                        value={propertyData.property_email}
                                        onChange={(e) => {
                                            setPropertyData({ ...propertyData, property_email: e.target.value })
                                        }}
                                    />
                                </div>
                            </div>

                            <div className='w-full px-4 pb-3 text-right'>
                                <button
                                    onClick={loading ? null : updateSetting}
                                    className='px-2 py-2 rounded bg-blue-600 hover:bg-blue-500 text-white text-xs cursor-pointer'
                                >
                                    {loading && <Loader />} Save Changes
                                </button>
                            </div>
                        </section>

                        {/* AI Behavior Settings & Custome Prompt & Danger Zone */}
                        <section className='w-full flex flex-col md:flex-row md:items-start gap-3'>
                            <div className='w-full'>
                                <div className='w-full section__card'>
                                    <div className='w-full flex items-center justify-between'>
                                        <div>
                                            <p className='font-semibold'>AI Behavior Settings</p>
                                            <p className='text-xs text-gray-600'>Control how AI intetacts and work with human user.</p>
                                        </div>
                                        <select
                                            className='border rounded outline-none text-sm p-1 border-blue-400 bg-blue-50'
                                            onChange={aiBehaviorEqualizer}
                                            value={propertySetting.behavior_equalizer}
                                        >
                                            <option value="balance_assistant">Balanced Assistant</option>
                                            <option value="friendly_guide">Friendly Guide</option>
                                            <option value="professional_expart">Professional Expert</option>
                                            <option value="customer_support">Customer Support</option>
                                            <option value="deep_expert">Deep Expert</option>
                                            <option value="sales_assitant">Sales Assistant</option>
                                            <option value="knowledge_base_assistant">Knowledge Base Assistant</option>
                                            <option value="custom">Custom</option>
                                            {customEqualizerList?.map(item => (
                                                <option value={item._id} key={item._id}>
                                                    {item.equalizer_name}
                                                </option>
                                            ))}
                                        </select>

                                        {isCustomEqualizer && (
                                            <button
                                                onClick={handleDeleteCustomEqualizer}
                                                className='w-6.25 h-6.25 grid place-items-center text-red-500
                                            cursor-pointer text-xs bg-red-200 rounded '>
                                                <FaTrash />
                                            </button>
                                        )}
                                    </div>
                                    {
                                        propertySetting.behavior_equalizer === "custom" && (
                                            <div className='w-full flex justify-end gap-1 text-xs'>
                                                <input type="text"
                                                    placeholder='Custom name...'
                                                    className='w-37 border rounded outline-none p-1 border-blue-400 bg-blue-50'
                                                    value={customEqualizerName}
                                                    disabled={savingEqualizer}
                                                    onChange={(e) => setCustomEqualizerName(e.target.value)}
                                                />
                                                <button
                                                    onClick={handleSaveCustomEqualizer}
                                                    disabled={!customEqualizerList || savingEqualizer}
                                                    className='bg-blue-50 border border-blue-200 font-semibold text-blue-600 rounded px-2 py-1 cursor-pointer'
                                                >
                                                    {savingEqualizer ? 'Saving...' : 'Save'}
                                                </button>
                                            </div>
                                        )
                                    }

                                    <div className='mt-4'>
                                        <div className='behavior__rows'>
                                            <div className='content__icon'>
                                                <div className={`bg-blue-100 w-8.5 h-7.5 rounded-sm p-1 grid place-items-center`}>
                                                    <FaUser
                                                        className={`text-blue-600`}
                                                        size={16}
                                                    />
                                                </div>
                                                <div className='content'>
                                                    <p>How AI Behaves with Humans</p>
                                                    <p>Set the AI's role and interaction style.</p>
                                                </div>
                                            </div>
                                            <select
                                                value={propertySetting.behaves_with_human}
                                                onChange={(e) => {
                                                    savePropertySetting({
                                                        ...propertySetting, behaves_with_human: e.target.value
                                                    })

                                                }}
                                                disabled={propertySetting.behavior_equalizer !== "custom"}
                                                className={`
                                                ${propertySetting.behavior_equalizer !== "custom" && 'bg-gray-200'}
                                            `}
                                            >
                                                <option value="helpful_assistant">Helpful Assistant</option>
                                                <option value="friendly_advisor">Friendly Advisor</option>
                                                <option value="professional_consultant">Professional Consultant</option>
                                                <option value="customer_support_agent">Customer Support Agent</option>
                                                <option value="expert_specialist">Expert Specialist</option>
                                                <option value="sales_assistant">Sales Assistant</option>
                                                <option value="strict_knowledge_assistant">Strict Knowledge Assistant</option>
                                            </select>
                                        </div>

                                        <div className='behavior__rows'>
                                            <div className='content__icon'>
                                                <div className={`bg-blue-100 w-8.5 h-7.5 rounded-sm p-1 grid place-items-center`}>
                                                    <PiStarFour
                                                        className={`text-blue-600`}
                                                        size={16}
                                                    />
                                                </div>
                                                <div className='content'>
                                                    <p>Response Creativity</p>
                                                    <p>Control the creativity level of AI response</p>
                                                </div>
                                            </div>
                                            <select
                                                value={propertySetting.response_creativity}
                                                onChange={(e) => {
                                                    savePropertySetting({
                                                        ...propertySetting, response_creativity: e.target.value
                                                    })
                                                }}
                                                disabled={propertySetting.behavior_equalizer !== "custom"}
                                                className={`
                                                ${propertySetting.behavior_equalizer !== "custom" && 'bg-gray-200'}
                                            `}
                                            >
                                                <option value="precise">Precise</option>
                                                <option value="balanced">Balanced</option>
                                                <option value="creative">Creative</option>
                                            </select>
                                        </div>

                                        <div className='behavior__rows'>
                                            <div className='content__icon'>
                                                <div className={`bg-blue-100 w-8.5 h-7.5 rounded-sm p-1 grid place-items-center`}>
                                                    <CiViewTimeline
                                                        className={`text-blue-600`}
                                                        size={16}
                                                    />
                                                </div>
                                                <div className='content'>
                                                    <p>Response Length</p>
                                                    <p>Set the preferred lenght of AI</p>
                                                </div>
                                            </div>
                                            <select
                                                value={propertySetting.response_length}
                                                onChange={(e) => {
                                                    savePropertySetting({
                                                        ...propertySetting, response_length: e.target.value
                                                    })
                                                }}
                                                disabled={propertySetting.behavior_equalizer !== "custom"}
                                                className={`
                                                ${propertySetting.behavior_equalizer !== "custom" && 'bg-gray-200'}
                                            `}
                                            >
                                                <option value="concise">Concise</option>
                                                <option value="short">Short</option>
                                                <option value="medium">Medium</option>
                                                <option value="detailed">Detailed</option>
                                                <option value="very_detailed">Very Detailed</option>
                                            </select>
                                        </div>

                                        <div className='behavior__rows'>
                                            <div className='content__icon'>
                                                <div className={`bg-blue-100 w-8.5 h-7.5 rounded-sm p-1 grid place-items-center`}>
                                                    <MdLanguage
                                                        className={`text-blue-600`}
                                                        size={16}
                                                    />
                                                </div>
                                                <div className='content'>
                                                    <p>Language</p>
                                                    <p>Choose the default language of AI response</p>
                                                </div>
                                            </div>
                                            <select
                                                value={propertySetting.language}
                                                onChange={(e) => {
                                                    savePropertySetting({
                                                        ...propertySetting, language: e.target.value
                                                    })

                                                }}
                                            >
                                                <option value="english">English</option>
                                                <option value="hindi">Hindi</option>
                                                <option value="auto">Auto Detect</option>
                                            </select>
                                        </div>

                                        <div className='behavior__rows'>
                                            <div className='content__icon'>
                                                <div className={`bg-blue-100 w-8.5 h-7.5 rounded-sm p-1 grid place-items-center`}>
                                                    <IoShieldCheckmarkOutline
                                                        className={`text-blue-600`}
                                                        size={16}
                                                    />
                                                </div>
                                                <div className='content'>
                                                    <p>Knowledge Strictness</p>
                                                    <p>Limit AI to your data source only.</p>
                                                </div>
                                            </div>
                                            <MySwitch
                                                value={propertySetting.knowledge_strictness}
                                                onChange={(v) => {
                                                    savePropertySetting({
                                                        ...propertySetting,
                                                        knowledge_strictness: v
                                                    })
                                                }}
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Custom Prompt & Tone */}
                                <div className='section__card'>
                                    <p className='font-semibold'>Custom Prompt & Tone</p>
                                    <p className='text-xs text-gray-600'>Customize the AI's personality and tone.</p>

                                    <div className='mt-4'>
                                        <div className='behavior__rows'>
                                            <div className='content__icon'>
                                                <div className={`bg-blue-100 w-8.5 h-7.5 rounded-sm p-1 grid place-items-center`}>
                                                    <TbPrompt
                                                        className={`text-blue-600`}
                                                        size={16}
                                                    />
                                                </div>
                                                <div className='content'>
                                                    <p>Custom System Prompt</p>
                                                    <p>Define how the AI should think and respond.</p>
                                                </div>
                                            </div>
                                            <button onClick={() => setEditPromptDialog(true)} className=' text-xs bg-blue-50 border border-blue-200 text-blue-600 font-semibold rounded p-1.5 cursor-pointer'>
                                                Edit Prompt
                                            </button>
                                        </div>

                                        <div className='behavior__rows'>
                                            <div className='content__icon'>
                                                <div className={`bg-blue-100 w-8.5 h-7.5 rounded-sm p-1 grid place-items-center`}>
                                                    <AiTwotoneNotification
                                                        className={`text-blue-600`}
                                                        size={16}
                                                    />
                                                </div>
                                                <div className='content'>
                                                    <p>Tone of Voice</p>
                                                    <p>Set the tone the AI should use.</p>
                                                </div>
                                            </div>
                                            <select
                                                value={propertySetting.tone_of_voice}
                                                onChange={(e) => {
                                                    savePropertySetting({
                                                        ...propertySetting, tone_of_voice: e.target.value
                                                    })
                                                }}
                                            >
                                                <option value="professional">Professional</option>
                                                <option value="friendly">Friendly</option>
                                                <option value="conversational">Conversational</option>
                                                <option value="formal">Formal</option>
                                                <option value="casual">Casual</option>
                                                <option value="empathetic">Empathetic</option>
                                                <option value="confident">Confident</option>
                                                <option value="direct">Direct</option>
                                                <option value="helpful">Helpful</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            </div>


                            <div className=''>
                                <TransferOwnership
                                    key={id}
                                    property={property}
                                    token={token}
                                    showToast={showToast}
                                />

                                {/* Danger Zone */}
                                <div className='mt-3 rounded-lg flex flex-col-reverse md:flex-row gap-4 overflow-hidden shadow border-gray-100'>
                                    <div className=''>
                                        <p className='p-4 font-semibold text-red-700 bg-red-50'>Danger Zone</p>
                                        <hr className='text-red-200' />
                                        <div className='p-4 bg-gray-50 flex items-center justify-center'>
                                            <div>
                                                <p className='text-xs font-bold'>Delete this property</p>
                                                <p className='text-xs text-gray-600 mt-2'>Once you delete a property, there is no going back. All crawl history, metadata, and generated embeds for {property?.name} will be permanently removed.</p>
                                            </div>
                                            <div className='px-4'>
                                                <button
                                                    onClick={() => {
                                                        dialogRef.current.showModal();
                                                    }}
                                                    className='bg-red-700 hover:bg-red-600 text-white rounded text-xs w-27 p-2 cursor-pointer outline-none'
                                                >
                                                    Delete Property
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>
                    </main>
                </div>
            </div>

            {/* Delete Dialog */}
            <dialog ref={dialogRef} className='bg-white rounded-xl max-w-md mx-auto mt-20 shadow-2xl transition backdrop:bg-slate-950/50 backdrop:backdrop-blur-xs'>
                <div className='p-4 flex items-center justify-between'>
                    <p className='font-semibold'>Are you absolutely sure?</p>
                    <span
                        onClick={() => {
                            dialogRef.current.close();
                        }}
                        className="material-symbols-outlined text-red-600 cursor-pointer">
                        close
                    </span>
                </div>
                <hr className='text-gray-200' />
                <div className='w-full p-6 flex flex-col gap-4'>
                    <div className='w-full bg-red-50 border border-red-200 p-2 rounded-md'>
                        <p className='text-red-700 text-[13px]'>
                            Unexpected bad things will happen if you don’t read this! This action <span className='text-red-900 font-semibold'>cannot</span> be undone. This will permanently delete the <span className='text-red-900 font-semibold'>{property?.name}</span> property and remove all associated data.
                        </p>
                    </div>
                    <p className='text-sm'>
                        Please type <span className='font-semibold'>{property?.name}</span>  to confirm.
                    </p>
                    <input
                        className='rounded-md border border-gray-400 bg-gray-50 text-xs p-2 outline-none'
                        type="text"
                        value={confirmationText}
                        onChange={(e) => {
                            setConfirmationText(e.target.value)
                            if (e.target.value === property?.name) {
                                setIsDelete(true);
                            } else {
                                setIsDelete(false);
                            }
                        }}
                    />
                    <button
                        onClick={isDelete ? deleteProperty : null}
                        className={`w-full ${isDelete ? 'bg-red-600' : 'bg-red-300'} text-white rounded-md text-sm p-3 cursor-pointer
                        `}>
                        I understand the consequences, delete this property
                    </button>
                </div>
            </dialog>

            <EditPromptDialog
                showToast={showToast}
                open={editPromptDialog}
                setOpen={(v) => {
                    setEditPromptDialog(v);
                }}
                value={propertySetting.custom_system_prompt}
                getData={(data) => {
                    return savePropertySetting({
                        ...propertySetting,
                        custom_system_prompt: data
                    })
                }}
                propertyId={property?._id}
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

export default PropertySetting;
