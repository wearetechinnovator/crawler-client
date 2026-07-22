import React, { useEffect, useState } from 'react'

const MySwitch = ({ onChange, value }) => {
    const [isTrue, setIsTrue] = useState(false);

    useEffect(() => {
        setIsTrue(value);
    }, [value])


    return (
        <div
            className={`
                w-10 h-5 rounded-xl  flex items-center cursor-pointer transition
                ${isTrue ? 'justify-end bg-blue-500' : 'justify-start bg-gray-300'}
            `}
            onClick={() => {
                onChange?.(!isTrue);
                setIsTrue(!isTrue)
            }}
        >
            <div className={`w-5 h-5 border rounded-full bg-white ${isTrue ? ' border-blue-500' : 'border-gray-300'}`}></div>
        </div>
    )
}

export default MySwitch