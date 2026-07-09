import React, { useEffect, useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";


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
                <DialogHeader>
                    <DialogTitle>Confirm</DialogTitle>
                    <DialogDescription>
                        Are You Sure?
                    </DialogDescription>
                </DialogHeader>
                <div className='w-full flex items-center gap-4'>
                    <button
                        onClick={() => {
                            onAction(true);
                        }}
                        className='bg-blue-500 text-white rounded w-25 py-1 cursor-pointer'>
                        Yes
                    </button>
                    <button
                        onClick={() => {
                            setOpen(false);
                            onAction(false);
                        }}
                        className='border border-blue-600 rounded w-25 py-1 cursor-pointer'>
                        No
                    </button>
                </div>
            </DialogContent>
        </Dialog>
    )
}

export default ConfirmDialog