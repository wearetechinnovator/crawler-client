import { useSelector } from 'react-redux';
import { useEffect, useState } from 'react'
import { motion } from "motion/react";
import { IoClose } from "react-icons/io5";

import useToast from '@/hooks/useToast';
import Toast from './Toast';
import Cookies from 'js-cookie';
import { isNumber } from '@/helper/validators';
import Loader from './Loading';
import { FaRegSave } from 'react-icons/fa';
import { editKnowledge } from '@/api/knowledgebase';



const KnowledgeEditDialog = ({ open, setOpen, defaultData }) => {
    const { toast, showToast, hideToast } = useToast();
    const propertyId = useSelector(state => state.property.currentPropertyId);
    const [data, setData] = useState({ source_id: '', max_page: '', propertyId: '' });
    const [loading, setLoading] = useState(false);


    useEffect(() => {
        if (!defaultData) return;
        setData({
            source_id: defaultData._id,
            max_page: defaultData.max_page,
            propertyId: propertyId
        })
    }, [defaultData])


    const updateKnowledge = async () => {
        try {
            setLoading(true);
            const { res, status } = await editKnowledge(data);
            if (status !== 200) {
                return showToast({ message: res.err, type: 'error' });
            }

            document.location.reload();
            return showToast({ message: res.msg, type: 'error' });

        } catch (err) {
            showToast({ message: "Something went wrong!", type: 'error' });
        }
    }


    const closeDialog = (back = false) => {
        if (!back) setOpen(false);
    }


    if (!open) {
        return;
    }

    return (
        <div onClick={() => closeDialog()} className='w-full h-full bg-[#00000027] z-99999 absolute top-0 flex items-center justify-center backdrop-blur-[2px]' >
            <motion.div
                className='rounded-lg bg-white w-[90%] lg:w-[30%] p-6 relative'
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
                <h1 className='font-bold mb-6'>Edit Knowledge source</h1>

                <div>
                    <p className='text-sm'>Max Page</p>
                    <input type="text"
                        placeholder='Enter No. page for crawl'
                        className='mt-1 border border-blue-200 focus:border-blue-400 outline-none w-full rounded p-1 px-2 text-sm'
                        value={data.max_page}
                        onChange={(e) => {
                            if(!isNumber(e.target.value)) return;
                            setData({ ...data, max_page: e.target.value })
                        }}
                    />
                </div>
                <button
                    onClick={()=>updateKnowledge()}
                    disabled={loading}
                    className='bg-blue-400 rounded text-white py-2 px-3 text-xs float-end mt-4 cursor-pointer'
                >
                    <FaRegSave size={16} className='inline' /> Save
                </button>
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

export default KnowledgeEditDialog
