import React from 'react';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';

const PropertySetting = () => {
    const { id } = useParams();
    const property = useSelector((state) => state.property.find(
        (p) => p._id.toString() === id.toString()
    ));

    console.log(property);

    return (
        <>
            <div className="min-h-screen bg-background text-on-background flex relative overflow-hidden">
                <Sidebar activeTab={'properties'} />
                <main className="grow flex flex-col min-h-screen overflow-y-auto bg-surface-container-lowest/20">
                    <Navbar />
                    <div className="p-6 w-full">
                        <h1 className='text-lg font-bold'>Property Setting</h1>
                        <p className='text-gray-600 text-sm'>
                            Manage your digital assets, verification methods, and property lifecycle.
                        </p>

                        <div className='mt-4 flex flex-col-reverse md:flex-row gap-4'>
                            <div className='w-full md:w-[70%]'>
                                <div className='w-full max-h-47.5 rounded-md border-gray-100 bg-white shadow'>
                                    <p className='p-4 font-semibold'>General Settings</p>
                                    <hr className='text-gray-200' />
                                    <div className='p-4 w-full'>
                                        <label htmlFor="" className='uppercase text-xs text-gray-500'>Property Name</label>
                                        <input type="text"
                                            className='border border-gray-300 rounded w-full outline-none p-2 text-xs'
                                        />
                                    </div>
                                    <div className='w-full px-4 pb-3 text-right'>
                                        <button
                                            onClick={null}
                                            className='px-2 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs cursor-pointer'
                                        >
                                            Save Changes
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
                                            <p className='text-xs text-gray-600'>Once you delete a property, there is no going back. All crawl history, metadata, and generated embeds for localhost will be permanently removed.</p>
                                        </div>
                                        <div className='px-4'>
                                            <button
                                                onClick={null}
                                                className='bg-red-700 hover:bg-red-600 text-white rounded-lg text-xs w-30 p-2 cursor-pointer'
                                            >
                                                Delete Property
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Status */}
                            <div className='w-full md:w-[30%] max-h-[310px] rounded-md border-gray-100 bg-white shadow'>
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
                                    <button className='mt-2 w-full cursor-pointer text-xs border border-blue-500 rounded-lg text-blue-600 p-2 flex items-center justify-center gap-1'>
                                        <span className="material-symbols-outlined text-green-600 text-[15px]!">
                                            verified
                                        </span>
                                        Re-verify Property
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </>
    )
}

export default PropertySetting;