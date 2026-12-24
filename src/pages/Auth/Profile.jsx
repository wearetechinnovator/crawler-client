import React, { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import Sidebar from '../../components/Sidebar';
import { LuUserRound } from "react-icons/lu";
import { IoShieldOutline } from "react-icons/io5";
import Toast from '../../components/Toast';
import useToast from '../../hooks/useToast';
import Cookies from 'js-cookie';
import { FaCircleUser } from "react-icons/fa6";
import { useSelector, useDispatch } from 'react-redux';
import { add } from '../../store/profileSlice';
import { updatePass } from '@/api/auth';
import { updateUser } from '@/api/user';



const Profile = () => {
    const token = Cookies.get("crawlid");
    const { toast, showToast, hideToast } = useToast();
    const [loading, setLoading] = useState(false);
    const dispatch = useDispatch();
    const profileData = useSelector(state => state.profile);
    const [base64Data, setBase64Data] = useState('');
    const [generalData, setGenarelData] = useState({
        fullName: '', profile: '', phoneNumber: '', removeImg: false, email: ""
    })
    const [securityData, setSecurityData] = useState({
        currentPass: '', newPass: '', confirmPass: ''
    })



    // Get Profile data;
    useEffect(() => {
        setGenarelData({
            fullName: profileData.name,
            phoneNumber: profileData.phone,
            profile: profileData.profile_img,
            email: profileData.email
        })
    }, [profileData])

    const updatePassword = async () => {
        if (!securityData.currentPass)
            return showToast({ message: "Current Password can't be blank", type: 'error' });
        else if (!securityData.newPass)
            return showToast({ message: "New Password can't be blank", type: 'error' });
        else if (!securityData.confirmPass)
            return showToast({ message: "Confirm Password can't be blank", type: 'error' });

        if (securityData.newPass !== securityData.confirmPass)
            return showToast({ message: "Confirm and New Password not match", type: 'error' });


        try {
            setLoading(true);
            const { res, status } = await updatePass(securityData)
            if (status !== 200) {
                return showToast({ message: res.err, type: 'error' });
            }

            return showToast({ message: res.msg, type: 'success' });

        } catch (err) {
            return showToast({ message: 'Something went wrong', type: 'error' });
        } finally {
            setLoading(false);
            setSecurityData({
                currentPass: '', newPass: '', confirmPass: ''
            })
        }
    }

    const uploadImg = async () => {
        const input = document.createElement("input");
        input.type = "file";
        input.accept = "image/*";

        input.onchange = (e) => {
            const file = e.target.files[0];
            const fileType = file.type.split("/")[1];
            const fileSize = file.size;
            const MAX_SIZE = 800 * 1024;

            if (!['jpg', 'jpeg', 'png', 'webp'].includes(fileType)) {
                return showToast({ message: 'Invalid File, Allow: [Jpg, Jpeg, Png, Webp]', type: 'error' });
            }

            if (fileSize > MAX_SIZE) {
                return showToast({ message: 'File size must be less than 800 KB', type: 'error' });
            }

            if (file) {
                const reader = new FileReader();
                reader.readAsDataURL(file);
                reader.onload = () => {
                    setBase64Data(reader.result);
                }
            }
        };

        setGenarelData({ ...generalData, removeImg: false });
        input.click();
    }

    const updateProfile = async () => {
        if (!generalData.fullName)
            return showToast({ message: "FullName can't be blank", type: 'error' });

        if (!generalData.phoneNumber)
            return showToast({ message: "phone number can't be blank", type: 'error' });

        try {
            setLoading(true);
            const { res, status } = await updateUser(generalData, base64Data);
            if (status !== 200) {
                return showToast({ message: res.err, type: 'error' });
            }

            setBase64Data("");
            
            setGenarelData(prev => ({
                ...prev, profile: res.data.profile_img, removeImg: false,
                phone: res.data.phone
            }));

            dispatch(add({
                ...profileData,
                name: res.data.name,
                profile_img: res.data.profile_img,
                phone: res.data.phone
            }));

            return showToast({ message: res.msg, type: 'success' });

        } catch (err) {
            return showToast({ message: 'Something went wrong', type: 'error' });
        } finally {
            setLoading(false);
        }
    }


    return (
        <>
            <div className="h-screen w-full bg-background text-on-background flex fixed">
                <Sidebar activeTab={'dashboard'} />
                <div className="content__body">
                    <Navbar />
                    <main>
                        <div className="w-full">
                            <h1 className='text-lg font-semibold'>Profile Settings</h1>
                            <p className='text-xs text-gray-600'>
                                Manage your personal information and security preferences.
                            </p>

                            <div className='w-full mt-8 flex flex-col md:flex-row items-start gap-6'>
                                <div className='w-full md:w-[65%] rounded-md bg-white p-4 border border-gray-200 shadow-sm'>
                                    <div className='flex items-center gap-2'>
                                        <LuUserRound size={20} className='text-blue-800' />
                                        <p className='font-semibold text-sm'>General Information</p>
                                    </div>
                                    <div className='mt-3 flex items-center gap-4'>
                                        {
                                            (!generalData.profile && !base64Data) ? (
                                                <FaCircleUser size={90} className='text-gray-200' />
                                            ) : (
                                                base64Data ? (
                                                    <img
                                                        src={base64Data}
                                                        className='h-22.5 w-22.5 rounded-full border-2 border-blue-200'
                                                    />
                                                ) :
                                                    <img
                                                        src={`${import.meta.env.VITE_API_URL}/public/${generalData.profile}`}
                                                        className='h-22.5 w-22.5 rounded-full border-2 border-blue-200'
                                                    />
                                            )
                                        }

                                        <div className='w-full flex flex-col gap-2'>
                                            <p className='text-xs font-semibold'>Profile Picture</p>
                                            <p className='text-xs text-gray-500'>JPG, JPEG or PNG. Max size of 800K</p>

                                            <div className='flex items-center gap-4'>
                                                <button
                                                    onClick={uploadImg}
                                                    className='bg-[#DCE9FF] hover:bg-[#c4cbd8] font-semibold rounded-md px-2 py-1.5 text-xs cursor-pointer'>
                                                    Upload New
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        setBase64Data('');
                                                        setGenarelData({ ...generalData, profile: '', removeImg: true });
                                                    }}
                                                    className='hover:bg-red-100 font-semibold rounded-md px-2 py-1.5 text-xs text-red-700 cursor-pointer'>
                                                    Remove
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <hr className='my-6 text-gray-300' />
                                    <div className='w-full flex items-center gap-4 mt-5'>
                                        <div className='w-full'>
                                            <label className='text-xs block text-gray-600 font-semibold'>Full Name</label>
                                            <input type="text"
                                                className='mt-1 w-full border border-gray-300 outline-none rounded-md px-3 py-2 text-xs'
                                                value={generalData.fullName}
                                                onChange={(e) => setGenarelData({ ...generalData, fullName: e.target.value })}
                                            />
                                        </div>
                                        <div className='w-full'>
                                            <label className='text-xs block text-gray-600 font-semibold'>
                                                Phone Number
                                            </label>
                                            <input type="text"
                                                className='mt-1 w-full border border-gray-300 outline-none rounded-md px-3 py-2 text-xs'
                                                value={generalData.phoneNumber}
                                                onChange={(e) => setGenarelData({ ...generalData, phoneNumber: e.target.value })}
                                            />
                                        </div>
                                        <div className='w-full'>
                                            <label className='text-xs block text-gray-600 font-semibold'>
                                                Email
                                            </label>
                                            <input type="text"
                                                className='mt-1 w-full border border-gray-300 outline-none rounded-md px-3 py-2 text-xs bg-gray-100'
                                                value={generalData.email}
                                                disabled
                                            />
                                        </div>
                                    </div>
                                    <div className='w-full flex justify-end mt-6'>
                                        <button
                                            onClick={updateProfile}
                                            className='bg-blue-500 hover:bg-blue-600 text-white rounded-md py-1.5 px-2 text-xs cursor-pointer'>
                                            Save Changes
                                        </button>
                                    </div>
                                </div>

                                {/*==================== [Change Password ] ===================*/}
                                {/* ========================================================= */}
                                <div className='w-full md:w-[35%] rounded-md bg-white p-4 border border-gray-200 shadow-sm'>
                                    <div className='flex items-center gap-2'>
                                        <IoShieldOutline size={20} className='text-blue-800' />
                                        <p className='font-semibold text-sm'>Security</p>
                                    </div>

                                    <div className='w-full mt-3.5'>
                                        <label className='text-xs block text-gray-600 font-semibold'>
                                            Current Password
                                        </label>
                                        <input type="password"
                                            className='mt-1 w-full border border-gray-300 outline-none rounded-md px-3 py-2 text-xs'
                                            value={securityData.currentPass}
                                            onChange={(e) => setSecurityData({ ...securityData, currentPass: e.target.value })}
                                        />
                                    </div>
                                    <div className='w-full my-4'>
                                        <label className='mt-1 text-xs block text-gray-600 font-semibold'>
                                            New Password
                                        </label>
                                        <input type="password"
                                            className='mt-1 w-full border border-gray-300 outline-none rounded-md px-3 py-2 text-xs'
                                            value={securityData.newPass}
                                            onChange={(e) => setSecurityData({ ...securityData, newPass: e.target.value })}
                                        />
                                    </div>
                                    <div className='w-full'>
                                        <label className='text-xs block text-gray-600 font-semibold'>
                                            Confirm Password
                                        </label>
                                        <input type="password"
                                            className='mt-1 w-full border border-gray-300 outline-none rounded-md px-3 py-2 text-xs'
                                            value={securityData.confirmPass}
                                            onChange={(e) => setSecurityData({ ...securityData, confirmPass: e.target.value })}
                                        />
                                    </div>

                                    <button
                                        onClick={updatePassword}
                                        className='w-full p-2 border border-blue-600 bg-blue-50 rounded-lg mt-4 text-xs text-blue-600 font-semibold hover:bg-blue-500 hover:text-white cursor-pointer hover:border-transparent'>
                                        Update Password
                                    </button>
                                </div>
                            </div>
                        </div>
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

export default Profile