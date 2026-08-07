import React, { useEffect, useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

import { FaRegTrashAlt } from "react-icons/fa";


const ConfirmDialog = ({ status, onAction, onClose }) => {
    const [open, setOpen] = useState(false);


    useEffect(() => {
        setOpen(status);
    }, [status])

    return (
        <Dialog open={open} onOpenChange={(v) => {
            setOpen(v)
            onClose(v)
        }}>
            <DialogContent className="sm:max-w-106.25">
                <div className='flex flex-col items-center'>
                    <div className='w-13 h-13 border-red-200 border-3 rounded-full bg-red-100 flex items-center justify-center'>
                        <FaRegTrashAlt size={20} className='text-red-500' />
                    </div>
                    <h1 className='font-semibold text-xl my-2'>Confirm Deletion</h1>
                    <p className='text-xs text-gray-500'>Are you sure you want to delete this.</p>
                </div>
                <div className='w-full flex items-center justify-center gap-4 text-xs'>
                    <button
                        onClick={() => {
                            setOpen(false);
                            onAction(false);
                        }}
                        className='border border-gray-300 rounded w-25 py-2 cursor-pointer'>
                        No
                    </button>
                    <button
                        onClick={() => {
                            onAction(true);
                        }}
                        className='bg-red-500 text-white rounded w-25 py-2 cursor-pointer'>
                        Yes, Delete
                    </button>
                </div>
            </DialogContent>
        </Dialog>
    )
}

export default ConfirmDialog