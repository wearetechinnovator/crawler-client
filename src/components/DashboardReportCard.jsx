import React from 'react';

const shades = {
    blue: {
        iconColor: 'text-blue-600',
        iconBg: 'bg-blue-100'
    },
    green: {
        iconColor: 'text-green-600',
        iconBg: 'bg-green-100'
    },
    teal: {
        iconColor: 'text-teal-600',
        iconBg: 'bg-teal-100'
    },
    orange: {
        iconColor: 'text-orange-600',
        iconBg: 'bg-orange-100'
    }
}

const DashboardReportCard = ({ shade, title, subtitle, score, Icon }) => {
    return (
        <div className='flex items-center border rounded-md p-3 gap-5 dashboard__num__card'>
            <div className={`${shades[shade].iconBg} w-11.25 h-11.25 rounded-md p-1 grid place-items-center`}>
                <Icon
                    className={`${shades[shade].iconColor}`}
                    size={26}
                />
            </div>
            <div className='text-xs'>
                <p className='text-gray-600 text-[11px]'>{title}</p>
                <p className='text-lg font-semibold my-1'>{score}</p>
                <p className='text-gray-600 text-[11px]'>{subtitle}</p>
            </div>
        </div>
    )
}

export default DashboardReportCard;
