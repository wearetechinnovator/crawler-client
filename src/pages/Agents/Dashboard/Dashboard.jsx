import { useEffect, useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import { ArrowRight, CheckCheck, CircleCheck, Clock3, Headphones, Inbox, MessagesSquare, UserRound } from "lucide-react";
import WaitingQueue from "@/components/agent/WaitingQueue";
import { elapsed, time, visitor } from "@/components/agent/format";



function Activity({ days }) {
    const total = days.reduce((sum, day) => sum + day.count, 0);
    const step = Math.max(1, Math.ceil(Math.max(...days.map(day => day.count)) / 4));

    return (
        <section className="desk-card desk-activity">
            <div className="desk-row"><h2>Resolution activity</h2><span>Last 7 days</span></div>
            <p><b>{total}</b> chats resolved</p>

            <div className="desk-plot" role="img" aria-label={"Chats resolved per day. " + days.map(d => new Date(d.date).toLocaleDateString() + " — " + d.count).join(", ")}>
                {[4, 3, 2, 1, 0].map(n => <div className="desk-gridline" key={n}><span>{step * n}</span></div>)}

                <div className="desk-bars">
                    {days.map((d, i) => <div key={d.date} title={new Date(d.date).toLocaleDateString() + " · " + d.count + " resolved"}>
                        <div className="desk-bar" style={{ height: d.count / (4 * step) * 100 + "%" }}>
                            {!!d.count && <b>{d.count}</b>}
                        </div>
                        <small>{i === 6 ? "Today" : new Date(d.date).toLocaleDateString("en-US", { weekday: "short" })}</small>
                    </div>)}
                </div>
            </div>
        </section>
    );
}

export default function AgentDashboard() {
    const { data, busy, perform } = useOutletContext();
    const { agent, pending, active, recent, resolved } = data;
    const navigate = useNavigate();
    const [now, setNow] = useState(Date.now);


    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(timer);
    }, []);

    const metrics = [
        [Inbox, "Waiting", pending.length, "amber"],
        [Headphones, "Active chat", active ? 1 : 0, "blue"],
        [CircleCheck, "Resolved today", resolved.at(-1).count, "green"],
        [Clock3, "Longest wait", pending.length ? elapsed(pending[0].createdAt, now) : "—", "purple"]
    ];

    async function join(q) {
        if (await perform("join-chat", { chat_queue_id: q._id })) navigate("/agent/chat");
    }


    return (
        <div className="desk-overview">
            <div className="desk-page">
                <div className="desk-row desk-heading">
                    <div>
                        <h1>Welcome back, {agent.name?.trim().split(/\s+/)[0] || "Agent"}</h1>
                        <p>{new Date(now).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</p>
                    </div>
                    <Link to="/agent/chat" className="desk-button">
                        <MessagesSquare size={17} />
                        {active ? "Resume chat" : "Open inbox"}
                        <ArrowRight size={16} />
                    </Link>
                </div>
                <div className="desk-metrics">
                    {metrics.map(([Icon, label, value, color]) =>
                        <div key={label} className="desk-card desk-metric">
                            <span className={color}><Icon size={21} /></span>
                            <div><p>{label}</p><b>{value}</b></div>
                        </div>)}
                </div>
                {active && <Link className="desk-banner" to="/agent/chat">
                    <span className="desk-status">In progress</span>
                    <strong>{visitor(active.chat_id)}</strong>
                    <p>{active.messages.at(-1)?.content}</p><ArrowRight size={17} />
                </Link>}
                <div className="desk-columns">
                    <Activity days={resolved} />
                    <WaitingQueue {...{ pending, active, busy, now, join }} compact />
                </div>
                <section className="desk-card desk-recent">
                    <h2>Recently resolved</h2>
                    {!recent.length && <p className="desk-empty">Your last five resolved conversations will appear here.</p>}
                    {recent.map(q => <div className="desk-history" key={q._id}>
                        <span className="desk-avatar"><UserRound size={17} /></span>
                        <strong title={q.chat_id}>{visitor(q.chat_id)}</strong>
                        <p>{q.last_msg}</p>
                        <span><CheckCheck size={14} /> Resolved</span>
                        <small>{time(q.updatedAt, true)}</small>
                    </div>)}
                </section>
            </div>
        </div>
    );
}
