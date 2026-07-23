import React, { useEffect, useState } from 'react'
import { PiPaintBucketBold } from "react-icons/pi";



const MyPicker = ({ className, id = "myColorPicker", onChange, value }) => {
    const [color, setColor] = useState('#ffff');


    useEffect(()=>{
        setColor(value)
    },[value])

    return (
        <>
            <div className='relative' title='Choose Custom Color'>
                <input
                    type="color"
                    className='invisible absolute w-0 h-0 z-0'
                    id={id}
                    value={color}
                    onChange={(e) => {
                        setColor(e.target.value)
                        onChange?.(e.target.value);
                    }}
                />
                <label
                    htmlFor={id}
                    className={`
                         w-7.5 h-7.5 rounded border shadow cursor-pointer 
                        flex items-center justify-center
                        ${className}
                    `}
                    style={{ backgroundColor: color }}
                >
                    <PiPaintBucketBold />
                </label>
            </div>

        </>
    )
}

export default MyPicker