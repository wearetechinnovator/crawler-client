import moment from 'moment/moment';

export function getDuration(startTime, endTime) {
    const start = moment(startTime);
    const end = moment(endTime);
    
    const duration = moment.duration(end.diff(start));
    
    const hours = Math.floor(duration.asHours());
    const minutes = duration.minutes();
    const seconds = duration.seconds();
    
    const parts = [];
    if (hours) parts.push(`${hours}h`);
    if (minutes) parts.push(`${minutes}m`);
    if (seconds) parts.push(`${seconds}s`);
    
    return {
        hours,
        minutes,
        seconds,
        str: parts.join(' ') || '0s'
    };
}
