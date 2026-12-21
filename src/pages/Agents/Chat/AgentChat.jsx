import { useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { ArrowLeft, Bot, Check, CircleCheck, Inbox, MessagesSquare, Send, UserRound } from "lucide-react";
import WaitingQueue from "@/components/agent/WaitingQueue";
import BotMarkdown from "@/components/BotMarkdown";
import { elapsed, time, visitor } from "@/components/agent/format";

function Thread({ active, now, busy, perform, showQueue, connected }) {
    const [draft, setDraft] = useState("");
    const [confirm, setConfirm] = useState(false);
    const body = useRef(null);
    const input = useRef(null);
    const nearBottom = useRef(true);
    const [unseen, setUnseen] = useState(false);
    const last = active.messages.at(-1);
    useEffect(() => {
        if (nearBottom.current || last?.role === "agent") {
            body.current.scrollTop = body.current.scrollHeight;
        } else {
            setUnseen(true);
        }
    }, [last?._id, last?.role]);

    async function send(e) {
        e.preventDefault();
        if (!draft.trim() || busy || confirm || !connected) return;
        const sent = draft;
        if (await perform("chat-to-customer", { query: sent.trim(), chatId: active.chat_id, queueId: active._id })) {
            setDraft(text => text === sent ? "" : text);
        }
        input.current?.focus();
    }

    return <>
        <div className="desk-thread-head">
            <button className="desk-icon desk-mobile" onClick={showQueue} aria-label="Show queue"><ArrowLeft size={20} /></button>
            <span className="desk-avatar"><UserRound size={20} /></span>
            <div className="desk-preview">
                <h2 title={active.chat_id}>{visitor(active.chat_id)}</h2>
                <small className="desk-status">Active · {elapsed(active.acceptedAt || active.updatedAt, now)}</small>
            </div>
            <button className="desk-button secondary" onClick={() => setConfirm(true)} disabled={busy || confirm}>
                <CircleCheck size={17} /> Resolve
            </button>
        </div>
        <div className="desk-messages" role="log" aria-label="Conversation" ref={body} onScroll={e => {
            const el = e.currentTarget;
            nearBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 64;
            if (nearBottom.current) setUnseen(false);
        }}>
            {active.messages.map((m, index) => {
                const mine = m.role === "agent";
                const bot = m.role === "bot";
                const previous = active.messages[index - 1];
                const divider = m.queueId === active._id && previous?.queueId !== active._id;
                return <div key={m._id}>
                    {divider && <div className="desk-divider">Live chat started</div>}
                    <div className={"desk-message " + m.role}>
                        {!mine && <span className="desk-avatar">{bot ? <Bot size={17} /> : <UserRound size={16} />}</span>}
                        <div>
                            <small>{mine ? "You" : bot ? "AI assistant" : "Visitor"} <time>{time(m.createdAt, new Date(m.createdAt).toDateString() !== new Date(now).toDateString())}</time></small>
                            {bot ? (
                                <div className="desk-bot-reply"><BotMarkdown>{m.content}</BotMarkdown></div>
                            ) : <p>{m.content}</p>}
                        </div>
                    </div>
                </div>;
            })}
            {last?.queueId !== active._id && <div className="desk-divider">You joined the chat</div>}
        </div>
        {unseen && <button className="desk-new" onClick={() => { body.current.scrollTop = body.current.scrollHeight; }}>New messages ↓</button>}
        {confirm ? <div className="desk-confirm">
            <div><strong>Resolve this conversation?</strong><p>The visitor will return to the AI assistant.</p></div>
            <button className="desk-button secondary" disabled={busy} onClick={() => setConfirm(false)}>Cancel</button>
            <button className="desk-button" disabled={busy} onClick={() => perform("resolve-chat", { chat_id: active.chat_id, queueId: active._id })}><Check size={16} /> Resolve chat</button>
        </div> : <form className="desk-compose" onSubmit={send}>
            <div>
                <textarea ref={input} maxLength={5000} rows={2} value={draft} onChange={e => setDraft(e.target.value)}
                    placeholder={connected ? "Write a reply…" : "Reconnecting…"} aria-label="Reply"
                    onKeyDown={e => {
                        if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) send(e);
                    }} />
                <button className="desk-button" disabled={!draft.trim() || busy || !connected} aria-label="Send reply"><Send size={17} /> Send</button>
            </div>
            <small>Enter to send · Shift + Enter for a new line</small>
        </form>}
    </>;
}

export default function AgentChat() {
    const { data, busy, perform, connected } = useOutletContext();
    const { active, pending } = data;
    const [now, setNow] = useState(Date.now);
    const [queueOpen, setQueueOpen] = useState(false);
    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(timer);
    }, []);
    async function join(q) {
        if (await perform("join-chat", { chat_queue_id: q._id })) setQueueOpen(false);
    }
    return (
        <div className={"desk-inbox " + (active && !queueOpen ? "show-thread" : "show-queue")}>
            <div className="desk-inbox-side">
                {active && <button className="desk-return" onClick={() => setQueueOpen(false)}>
                    <MessagesSquare size={18} /> Back to {visitor(active.chat_id)}
                </button>}
                <WaitingQueue {...{ pending, active, now, join, busy }} />
            </div>
            <section className="desk-card desk-thread">
                {active ? <Thread key={active._id} {...{ active, now, busy, perform, connected }} showQueue={() => setQueueOpen(true)} /> :
                    <div className="desk-center">
                        <span className="desk-illustration"><MessagesSquare size={36} /></span>
                        <h2>{pending.length ? "Ready for your next chat?" : "No active conversation"}</h2>
                        <p>{pending.length ? "Join a visitor from the waiting queue to start replying." : "When a visitor requests support, you’ll see them in the queue."}</p>
                        {!!pending.length && <button className="desk-button" disabled={busy} onClick={() => join(pending[0])}><Inbox size={17} /> Join next chat</button>}
                    </div>}
            </section>
        </div>
    );
}
