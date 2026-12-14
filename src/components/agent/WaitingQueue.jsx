import { useState } from "react";
import { ArrowRight, CheckCheck, Clock3, Search, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import { elapsed, visitor } from "./format";

export default function WaitingQueue({ pending, active, now, join, busy, compact = false }) {
    const [search, setSearch] = useState("");
    const filtered = compact ? pending.slice(0, 4) : pending.filter(q =>
        [visitor(q.chat_id), q.chat_id, q.last_msg].join(" ").toLowerCase().includes(search.toLowerCase().trim())
    );



    return (
        <section className="desk-card desk-queue">
            <div className="desk-row">
                <h2>Waiting queue <span className="desk-count">{pending.length}</span></h2>
                {compact && <Link className="desk-link" to="/agent/chat">View inbox <ArrowRight size={15} /></Link>}
            </div>

            {!compact && (
                <label className="desk-search">
                    <Search size={16} />
                    <input aria-label="Search queue"
                        type="search" placeholder="Search visitors or messages"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </label>
            )}

            {active && !!pending.length && (
                <p className="desk-note">
                    Resolve your active chat to join another.
                </p>
            )}

            <div className="desk-list">
                {filtered.map(q => <div className="desk-queue-row" key={q._id}>
                    <div className="desk-avatar"><UserRound size={17} /></div>
                    <div className="desk-preview">
                        <strong title={q.chat_id}>{visitor(q.chat_id)}</strong>
                        <p title={q.last_msg}>{q.last_msg || "Requested support"}</p>
                        <small><Clock3 size={12} /> {elapsed(q.createdAt, now)} waiting</small>
                    </div>
                    <button className="desk-button secondary small" disabled={busy || !!active} onClick={() => join(q)}>
                        Join
                    </button>
                </div>)}

                {!filtered.length && (
                    <div className="desk-center">
                        {pending.length ? <Search /> : <CheckCheck />}
                        <strong>{pending.length ? "No matches" : "Queue is clear"}</strong>
                        {pending.length ? "Try another name or message." : "New requests will appear here."}
                    </div>
                )}
            </div>
        </section>
    );
}
