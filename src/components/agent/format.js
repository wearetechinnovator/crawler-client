export const visitor = id => "Visitor #" + id.slice(-6).toUpperCase();

export function elapsed(start, now) {
    const secs = Math.max(0, Math.floor((now - new Date(start).getTime()) / 1000));
    if (secs < 60) return secs + "s";
    if (secs < 3600) return Math.floor(secs / 60) + "m " + secs % 60 + "s";
    return Math.floor(secs / 3600) + "h " + Math.floor(secs / 60) % 60 + "m";
}

export function time(date, withDay = false) {
    if (!date) return "";
    return new Date(date).toLocaleString("en-US", {
        ...(withDay && { month: "short", day: "numeric" }), hour: "numeric", minute: "2-digit"
    });
}
