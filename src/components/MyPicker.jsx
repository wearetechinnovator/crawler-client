import React, { useState } from 'react'
import { PiPaintBucketBold } from "react-icons/pi";



const MyPicker = ({ className, id = "myColorPicker" }) => {
    const [color, setColor] = useState('#ffff')

    return (
        <>
            <div className='relative'>
                <input
                    type="color"
                    className='invisible absolute w-0 h-0 z-0'
                    id={id}
                    value={color}
                    onChange={(e) => {
                        console.log(e.target.value)
                        setColor(e.target.value)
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