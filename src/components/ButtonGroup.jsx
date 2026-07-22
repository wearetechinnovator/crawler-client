import React, { useEffect, useState } from 'react'


// const data = [
//     { label: 'Small', value: 'small', icon:'' },
//     { label: 'Medium', value: 'medium' },
//     { label: 'Large', value: 'large' }
// ]
const ButtonGroup = ({ className, data = [], onChange, value }) => {
    const [selected, setSelected] = useState("");


    useEffect(() => {
        setSelected(value)
    }, [value])



    if(data.length <1) return;

    return (
        <div className={`btn__grp ${className}`}>
            {
                data.map((d, index) => {
                    return (
                        <div key={index}
                            className={`btn__grp__child ${d.value === selected && 'active'}`}
                            onClick={() => {
                                onChange(d.value);
                                setSelected(d.value);
                            }}
                        >
                            {d.icon && <d.icon />}
                            {d.label}
                        </div>
                    )
                })
            }
        </div>
    )
}

export default ButtonGroup;
