export default function Avatar({ name = "Agent", photo }) {
    const initials = name.trim().split(/\s+/).slice(0, 2).map(n => n[0]).join("").toUpperCase();
    return <span className="desk-avatar" aria-hidden="true">
        {photo ? <img src={photo} alt="" /> : initials || "A"}
    </span>;
}
