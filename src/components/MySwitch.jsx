import React, { useEffect, useState } from 'react'



const MySwitch = ({ onChange, value, size = 'md' }) => {
    const [isTrue, setIsTrue] = useState(false);
    const [switchBodySize, setSwitchBodySize] = useState({ h: 5, w: 10 });
    const [togglerSize, setTogglerSize] = useState({ h: 5, w: 5 });


    useEffect(() => {
        setIsTrue(value);
    }, [value])

    useEffect(() => {
        if (size === "lg") {
            setSwitchBodySize({ h: 5, w: 10 });
            setTogglerSize({ h: 5, w: 5 })
        }
        else if (size === "md") {
            setSwitchBodySize({ h: 4, w: 8 });
            setTogglerSize({ h: 4, w: 4 })
        }
        else if (size === "sm") {
            setSwitchBodySize({ h: 2, w: 8 });
            setTogglerSize({ h: 4, w: 4 })
        }
    }, [size])


    return (
        <div
            className={`
                w-${switchBodySize.w} h-${switchBodySize.h} rounded-xl  flex items-center cursor-pointer transition
                ${isTrue ? 'justify-end bg-blue-500' : 'justify-start bg-gray-300'}
                group
            `}
            onClick={() => {
                onChange?.(!isTrue);
                setIsTrue(!isTrue)
            }}
        >
            <div className={`
                w-${togglerSize.w} h-${togglerSize.h} border-2 rounded-full bg-white
                ${isTrue ? 'border-blue-500' : 'border-gray-300'}
                group-active:w-5
            `}></div>
        </div>
    )
}

export default MySwitch;
