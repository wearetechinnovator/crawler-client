import React, { useEffect, useRef, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import { useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import useToast from '../../hooks/useToast';
import Toast from '../../components/Toast';
import Cookies from 'js-cookie';
import { FaPlay } from "react-icons/fa";
import { useDispatch } from 'react-redux';
import { clearAll, add } from '../../store/propertySlice';
import { updateProperty } from '@/api/property';
import { motion } from "motion/react"
import { businessTypes } from '@/helper/constants';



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
    const [settingData, setSettingData] = useState({ name: '', business_type: '' });
    const dialogRef = useRef(null);
    const [confirmationText, setConfirmationText] = useState('');
    const [isDelete, setIsDelete] = useState(false);


    // Set Property Data (LIKE: name, etc.)
    useEffect(() => {
        if (property)
            setSettingData({
                ...settingData, name: property.name,
                business_type: property.business_type
            })
    }, [property])


    const updateSetting = async () => {
        try {
            setLoading(true);
            const { res, status } = await updateProperty(settingData, id);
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
            const { res, status } = await updateProperty(id);
            if (status !== 200) {
                return showToast({ message: res.err, type: 'error' });
            }

            // If property length 1 mean current is deleted;
            if (allProperty.length === 1) {
                dispatch(clearAll());
                window.localStorage.removeItem('current-prop');
                navigate("/create-property");
            } else {
                const fileterProperty = allProperty.filter((p) => p._id !== id);
                dispatch(add(fileterProperty));

                window.localStorage.setItem('current-prop', fileterProperty[0]._id);
                navigate(-1);
            }

        } catch (error) {
            return showToast({ message: 'Something went wrong', type: 'error' });
        } finally {
            setLoading(false);
        }
    }

    return (
        <>
            <div className="h-screen w-full bg-background text-on-background flex fixed">
                <Sidebar activeTab={'properties'} />
                <div className="content__body">
                    <Navbar />
                    <main>
                        <div className="w-full">
                            <h1 className='text-lg font-bold'>Property Setting</h1>
                            <p className='text-gray-600 text-sm'>
                                Manage your digital assets, verification methods, and property lifecycle.
                            </p>

                            <div className='mt-4 flex flex-col-reverse md:flex-row gap-4'>
                                <div className='w-full md:w-[70%]'>
                                    <div className='w-full max-h-47.5 rounded-md border-gray-100 bg-white shadow'>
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
                                                    value={settingData.name}
                                                    onChange={(e) => {
                                                        setSettingData({ ...settingData, name: e.target.value })
                                                    }}
                                                />
                                            </div>
                                            <div className='p-4 w-full'>
                                                <label htmlFor="propertyName" className='uppercase text-xs text-gray-500'>
                                                    Business Type
                                                </label>
                                                <select
                                                    value={settingData.business_type}
                                                    onChange={(e) => setSettingData({ ...settingData, business_type: e.target.value })}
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
                                        </div>

                                        <div className='w-full px-4 pb-3 text-right'>
                                            <button
                                                onClick={loading ? null : updateSetting}
                                                className='px-2 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs cursor-pointer'
                                            >
                                                {loading && <Loader />} Save Changes
                                            </button>
                                        </div>
                                    </div>

                                    {/* Danger Zone */}
                                    <div className='mt-5 w-full max-h-47.5 rounded-md border-gray-100 shadow'>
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
                                                    className='bg-red-700 hover:bg-red-600 text-white rounded-lg text-xs w-30 p-2 cursor-pointer outline-none'
                                                >
                                                    Delete Property
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/*======================== Unverify Status =================*/}
                                {/* ======================================================== */}
                                {
                                    !property?.is_verified && (
                                        <div className='w-full md:w-[30%] max-h-77.5 rounded-md border-gray-100 bg-white shadow'>
                                            <p className='p-4 font-semibold'>Verification</p>
                                            <hr className='text-gray-200' />
                                            <div className='py-4 px-8 flex flex-col items-center justify-center gap-2'>
                                                <div className='w-12.5 h-12.5 bg-orange-200 rounded-full p-4 flex items-center justify-center'>
                                                    <span className="material-symbols-outlined text-orange-700">
                                                        warning
                                                    </span>
                                                </div>
                                                <p className='text-xs text-orange-700 font-semibold'>CURRENT STATUS</p>
                                                <span className='bg-orange-100 text-orange-900 rounded-full px-2 py-1 font-semibold text-xs'>
                                                    UNVERIFIED
                                                </span>
                                                <p className='text-xs text-orange-900 text-center w-full md:w-[80%]'>
                                                    Ownership for this property has not been confirmed yet. Verification is required to enable crawling.
                                                </p>
                                                <button
                                                    onClick={() => navigate("/verification-method", {
                                                        state: {
                                                            ...property,
                                                            from: 'setting'
                                                        }
                                                    })}
                                                    className='mt-2 w-full cursor-pointer text-xs border border-blue-500 rounded-lg text-blue-600 p-2 flex items-center justify-center gap-1'>
                                                    <span className="material-symbols-outlined text-green-600 text-[15px]!">
                                                        verified
                                                    </span>
                                                    Re-verify Property
                                                </button>
                                            </div>
                                        </div>
                                    )
                                }


                                {/*======================== Re-crawl =======================*/}
                                {/* ======================================================== */}
                                {
                                    property?.is_verified && property?.is_crawled === 'crawled' && (
                                        <div className='w-full md:w-[30%] max-h-62 rounded-md border-gray-100 bg-white shadow'>
                                            <p className='p-4 font-semibold'>Re-Crawl</p>
                                            <hr className='text-gray-200' />
                                            <div className='py-4 px-8 flex flex-col items-center justify-center gap-2'>
                                                <div className='w-12.5 h-12.5 bg-blue-200 rounded-full p-4 flex items-center justify-center'>
                                                    <span className="material-symbols-outlined text-blue-700">
                                                        refresh
                                                    </span>
                                                </div>
                                                <p className='text-xs text-blue-700 font-semibold'>CURRENT STATUS</p>
                                                <span className='bg-blue-100 text-blue-900 rounded-full px-2 py-1 font-semibold text-xs'>
                                                    VERIFIED
                                                </span>
                                                <button
                                                    onClick={() => navigate("/crawl", {
                                                        state: { 
                                                            propertyId: property?._id,
                                                            reCrawl: true
                                                        }
                                                    })}
                                                    className='mt-2 w-full cursor-pointer text-xs border border-blue-500 rounded-lg text-blue-600 p-2 flex items-center justify-center gap-1'>
                                                    <FaPlay />
                                                    Re-crawl Property
                                                </button>
                                            </div>
                                        </div>
                                    )
                                }

                                {/*======================== Crawl =======================*/}
                                {/* ======================================================== */}
                                {
                                    property?.is_verified && property?.is_crawled !== 'crawled' && property?.is_crawled !== 'crawling' && (
                                        <div className='w-full md:w-[30%] max-h-62 rounded-md border-gray-100 bg-white shadow'>
                                            <p className='p-4 font-semibold'>Crawl</p>
                                            <hr className='text-gray-200' />
                                            <div className='py-4 px-8 flex flex-col items-center justify-center gap-2'>
                                                <div className='w-12.5 h-12.5 bg-blue-200 rounded-full p-4 flex items-center justify-center'>
                                                    <span className="material-symbols-outlined text-blue-700">
                                                        refresh
                                                    </span>
                                                </div>
                                                <p className='text-xs text-blue-700 font-semibold'>CURRENT STATUS</p>
                                                <span className='bg-blue-100 text-blue-900 rounded-full px-2 py-1 font-semibold text-xs'>
                                                    VERIFIED
                                                </span>
                                                <button
                                                    onClick={() => navigate("/crawl", {
                                                        state: { propertyId: property?._id }
                                                    })}
                                                    className='mt-2 w-full cursor-pointer text-xs border border-blue-500 rounded-lg text-blue-600 p-2 flex items-center justify-center gap-1'>
                                                    <FaPlay />
                                                    Crawl Property
                                                </button>
                                            </div>
                                        </div>
                                    )
                                }

                            </div>
                        </div>
                    </main>
                </div>
            </div>

            {/* Delete Dialog */}
            <dialog ref={dialogRef} className='bg-white rounded-xl max-w-md mx-auto mt-20 shadow-2xl transition'>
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
        </>
    )
}

export default PropertySetting;