import React, { useEffect, useRef, useState } from 'react'
import { FaCaretDown } from "react-icons/fa";
import { AiOutlineSearch } from "react-icons/ai";
import { BsFillGridFill } from "react-icons/bs";
import { useNavigate } from 'react-router-dom';
import useToast from '../hooks/useToast';
import Toast from './Toast';
import Cookies from 'js-cookie';
import { add, addCurrentPropertyId } from '../store/propertySlice';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'motion/react';



const PropertiesList = () => {
    const dispatch = useDispatch();
    const token = Cookies.get('crawlid');
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);
    const [allProperties, setAllProperties] = useState([]);
    const [filterProperties, setFilterProperties] = useState([]);
    const [currentProperties, setCurrentProperties] = useState(null);
    const { toast, showToast, hideToast } = useToast();
    const [searchTxt, setSearchTxt] = useState('');
    const ulRef = useRef(null);



    const getSelectedProperty = async () => {
        try {
            const URL = `${import.meta.env.VITE_API_URL}/api/v1/users/get-user`;
            const req = await fetch(URL, { headers: { "x-crawler": token } })
            const res = await req.json();
            if (req.status !== 200 || res.err) {
                showToast({ message: res.err, type: 'error' });
                return null;
            }

            return res.data?.selected_property || null;

        } catch (err) {
            showToast({ message: "Something went wrong!", type: 'error' });
            return null;
        }
    }

    useEffect(() => {
        (async () => {
            try {
                const URL = `${import.meta.env.VITE_API_URL}/api/v1/properties/get-all-properties`;
                const req = await fetch(URL, { headers: { "x-crawler": token } })
                const res = await req.json();
                if (req.status !== 200) {
                    showToast({ message: res.err, type: 'error' });
                    return;
                }

                setAllProperties(res.data);
                setFilterProperties(res.data);
                dispatch(add(res.data));

                let getCurrentPropertyId = await getSelectedProperty() ||  localStorage.getItem("current-prop");

                // If No Property set, then set first one as a current;
                if (!getCurrentPropertyId) {
                    setCurrentProperties(res.data[0]);

                    dispatch(addCurrentPropertyId(res.data[0]._id));
                    localStorage.setItem("current-prop", res.data[0]._id);
                    return;
                }

                // If already set then set this as a current property;
                const currentPropertyData = res.data.find((p) => p._id === getCurrentPropertyId);
                setCurrentProperties(currentPropertyData);

                dispatch(addCurrentPropertyId(currentPropertyData._id));
                localStorage.setItem("current-prop", currentPropertyData._id);

            } catch (err) {
                showToast({ message: "Something went wrong!", type: 'error' });
            }
        })()
    }, [])


    const onSearchProperties = (e) => {
        const text = e.target.value;
        setSearchTxt(text);

        if (text === "") {
            setFilterProperties(allProperties);
            return;
        }

        const searchResult = filterProperties.filter(p => p.name.toLowerCase().includes(text.toLowerCase()));
        setFilterProperties(searchResult);
    }


    const switchProperty = async (pData) => {
        const URL = `${import.meta.env.VITE_API_URL}/api/v1/users/switch-property`;
        const req = await fetch(URL, {
            method: 'PATCH',
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ propertyId: pData._id, token })
        })
        const res = await req.json();
        if (req.status !== 200) {
            showToast({ message: res.err, type: 'error' });
            return;
        }

        setCurrentProperties(pData);
        localStorage.setItem("current-prop", pData._id);
        dispatch(addCurrentPropertyId(pData._id));

        location.reload();
    }

    return (
        <div className='relative group z-999' >
            <p className='text-[10px] text-indigo-500 px-1 uppercase'>Properties</p>
            <div onClick={() => setOpen(!open)}
                className='flex items-center gap-1 text-xs hover:bg-blue-100 rounded px-1 cursor-pointer'>
                <span className='truncate max-w-25'>{currentProperties?.name}</span>
                <FaCaretDown />
            </div>

            {
                open && (
                    <motion.div
                        initial={{ y: 40, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{
                            duration: 0.0,
                            ease: "easeOut",
                        }}
                        className={`
                            absolute bg-surface-container left-0 top-full mt-1 border border-outline-variant rounded-lg shadow-xl transition-all duration-200 transform origin-top-right z-50
                        `}
                    >
                        <div className='relative m-2'>
                            <AiOutlineSearch className='absolute top-1.75 left-2' />
                            <input
                                type="search"
                                placeholder='Find your Properties'
                                className='border border-gray-400 rounded px-6 py-1 outline-none text-[13px]'
                                onChange={onSearchProperties}
                                value={searchTxt}
                            />
                        </div>

                        <ul className='text-xs max-h-30 overflow-auto' ref={ulRef}>
                            {
                                filterProperties?.map((p, _) => {
                                    return (
                                        <li key={p._id}
                                            onClick={async () => await switchProperty(p)}
                                            className={`p-2 hover:bg-gray-300 cursor-pointer 
                                                ${currentProperties?._id === p?._id ? 'border-l-3 border-indigo-500 bg-indigo-100' : ''}`
                                            }
                                        >
                                            {p.name}
                                        </li>
                                    )
                                })
                            }
                        </ul>

                        <button
                            onClick={() => navigate("/properties")}
                            className='text-blue-500 cursor-pointer mt-1 w-full p-2 py-3 text-xs text-blue flex items-center gap-1 justify-center border-t border-gray-300 z-50'>
                            <BsFillGridFill /> 
                            <span>View all Properties</span>
                        </button>
                    </motion.div>
                )
            }

            <Toast
                message={toast.message}
                type={toast.type}
                isVisible={toast.isVisible}
                onClose={hideToast}
            />
        </div>
    )
}

export default PropertiesList;