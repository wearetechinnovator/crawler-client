import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import Toast from '../../components/Toast';
import { useSelector } from 'react-redux';
import { lazy, Suspense, useEffect, useState } from 'react';
import { ImEmbed } from "react-icons/im";
import useToast from "@/hooks/useToast";
import { rotateKey } from "@/api/property";
import { FaCheck } from "react-icons/fa6";
import { MdContentCopy } from "react-icons/md";
import { IoIosDocument, IoIosRocket } from "react-icons/io";
import { TiKey } from "react-icons/ti";
import Loading from '../../components/Loading'

const JsonEditor = lazy(() => import('@/components/JsonEditor'));

function CopyButton({ text, label, onError, primary = false, children = 'Copy' }) {
    const [copiedText, setCopiedText] = useState(null);
    const copied = !!text && copiedText === text;

    useEffect(() => {
        if (!copiedText) return;
        const timer = setTimeout(() => setCopiedText(null), 2000);
        return () => clearTimeout(timer);
    }, [copiedText]);

    async function copy() {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedText(text);
        } catch {
            onError({ message: 'Clipboard unavailable. Select the text to copy it manually.', type: 'error' });
        }
    }

    return (
        <button
            type="button"
            aria-label={label}
            disabled={!text}
            onClick={copy}
            className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 text-xs font-semibold disabled:cursor-default disabled:opacity-50 ${primary
                ? 'rounded bg-blue-600 px-2.5 py-1.5 text-white hover:bg-blue-700'
                : 'text-gray-600 hover:text-blue-600 dark:text-gray-300'}`}
        >
            {copied ? <FaCheck /> : <MdContentCopy size={15} />}
            <span aria-live="polite">{copied ? 'Copied' : children}</span>
        </button>
    );
}

function ChatApi({ publicKey, onError }) {
    const endpoint = `${import.meta.env.VITE_API_URL}/api/v1/web/public-chat`;
    const query = 'What are your opening hours?';
    const request = JSON.stringify({ 'api-key': publicKey || 'YOUR_API_KEY', query }, null, 2);
    const response = JSON.stringify({ data: { query, message: 'We are open from 9 AM to 6 PM.' } }, null, 2);
    const snippet = `const response = await fetch(${JSON.stringify(endpoint)}, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(${request.replaceAll('\n', '\n  ')})
});
const res = await response.json();
if (!response.ok) throw new Error(res.err || "Chat request failed");
console.log(res.data.query, res.data.message);`;



    return (
        <section aria-labelledby="chat-api-title" className="content__card mt-0! min-w-0 @min-[44rem]:col-span-2">
            <h2 id="chat-api-title" className="text-lg font-semibold">Chat API</h2>
            <p className="text-xs text-gray-500">
                Send questions directly from your application and receive AI-powered chatbot responses.
            </p>
            <div className="my-4 flex flex-wrap items-center gap-3 rounded-md border border-blue-100 px-3 py-2 dark:border-slate-700">
                <span className="rounded bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">POST</span>
                <code className="order-last w-full select-all text-xs wrap-anywhere @min-[38rem]:order-0 @min-[38rem]:w-auto @min-[38rem]:flex-1">
                    {endpoint}
                </code>
                <code className="hidden text-xs text-gray-500 @min-[24rem]:block">application/json</code>
                <CopyButton label="Copy API URL" text={endpoint} onError={onError}>Copy URL</CopyButton>
            </div>
            <div className="grid min-w-0 gap-4 @min-[44rem]:grid-cols-2">
                {[
                    // { name: 'chat-api-js', title: 'JavaScript example', code: snippet, primary: true },
                    { name: 'chat-api-request', title: 'Request body', code: request },
                    { name: 'chat-api-response', title: 'Example response', code: response },
                ].map(({ name, title, code, primary }) => (
                    <div key={name} className={`min-w-0 overflow-hidden rounded-lg border border-blue-100 bg-[#272822] dark:border-slate-700 ${primary ? 'col-span-full' : ''}`}>
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-100 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800">
                            <h3 className="text-sm font-semibold">{title}</h3>
                            {primary ? (
                                <CopyButton primary label="Copy JavaScript example" text={publicKey && code} onError={onError}>
                                    Copy JavaScript
                                </CopyButton>
                            ) : (
                                <CopyButton label={`Copy ${title.toLowerCase()}`} text={code} onError={onError} />
                            )}
                        </div>
                        <Suspense fallback={<pre className="whitespace-pre-wrap p-3 text-xs text-white wrap-anywhere">{code}</pre>}>
                            <JsonEditor
                                name={name}
                                className="my-2"
                                value={code}
                                mode={primary ? 'javascript' : 'json'}
                                theme="monokai"
                                readOnly
                                wrapEnabled
                                width="100%"
                                minLines={6}
                                maxLines={Infinity}
                                fontSize={13}
                                lineHeight={20}
                                showPrintMargin={false}
                                highlightActiveLine={false}
                                setOptions={{ useWorker: false, showFoldWidgets: false, highlightGutterLine: false }}
                            />
                        </Suspense>
                    </div>
                ))}
            </div>
        </section>
    );
}

const Integration = () => {
    const { toast, showToast, hideToast } = useToast();
    const [loading, setLoading] = useState(false);
    const [rotatedKeys, setRotatedKeys] = useState({});
    const propertyId = useSelector(state => state.property.currentPropertyId);
    const property = useSelector((state) => state.property.properties.find(
        (p) => p._id.toString() === String(propertyId)
    ));
    const publicKey = rotatedKeys[propertyId] || property?.public_key;
    const jsSnippet = `<script src="${import.meta.env.VITE_WIDGET_DOMAIN}/widget.js" data-key="${publicKey || 'YOUR_API_KEY'}"></script>`;


    const rotateApiKey = async () => {
        try {
            setLoading(true);
            const { res, status } = await rotateKey(propertyId);
            if (status !== 200) {
                showToast({ message: res.err, type: 'error' });
                return
            }

            setRotatedKeys(keys => ({ ...keys, [propertyId]: res.key }));
            return showToast({ message: res.msg, type: 'success' });

        } catch {
            return showToast({ message: 'Something went wrong', type: 'error' });
        } finally {
            setLoading(false);
        }
    }

    return (
        <>
            <div className="h-screen w-full bg-background text-on-background flex fixed">
                <Sidebar activeTab="integration" startCollapsed={window.matchMedia('(max-width: 640px)').matches} />
                <div className="content__body">
                    <Navbar />
                    <main className="@container">
                        <section className='w-full'>
                            <div>
                                <div className='flex items-center gap-2'>
                                    <h1 className="text-xl font-bold text-on-surface tracking-tight font-sans">
                                        Integration
                                    </h1>
                                    <div className=' w-6.5 h-6.5 bg-blue-50 p-1 flex items-center justify-center rounded'>
                                        <ImEmbed className='text-blue-500' size={20} />
                                    </div>
                                </div>
                                <p className='text-xs text-gray-500 mt-1.5'>
                                    Seamlessly integrate your AI chatbot into your website and applications.
                                </p>
                            </div>
                        </section>


                        <div className="mt-4 grid grid-cols-1 gap-4 @min-[44rem]:grid-cols-[minmax(0,1.27fr)_minmax(0,1fr)]">
                            <div className="flex min-w-0 flex-col gap-4">
                                <section className="content__card mt-0!">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <h2 className="text-lg font-semibold">Public Key</h2>
                                        <button
                                            type="button"
                                            onClick={rotateApiKey}
                                            disabled={loading || !propertyId}
                                            className="inline-flex cursor-pointer items-center gap-1 rounded border border-blue-500 
                                            px-1 py-1.5 text-sm font-semibold text-blue-600 hover:bg-blue-50 disabled:cursor-wait
                                            disabled:bg-blue-500 disabled:text-white"
                                        >
                                            {loading ? <Loading /> : <TiKey size={19} />}
                                            Rotate API Key
                                        </button>
                                    </div>
                                    <div className="mt-2 flex items-center gap-2 rounded-md border border-blue-100 bg-gray-100 px-2 py-2 text-sm text-gray-600">
                                        <span className="min-w-0 flex-1 truncate select-all" title={publicKey}>
                                            {publicKey}
                                        </span>
                                        <CopyButton label="Copy public key" text={publicKey} onError={showToast} />
                                    </div>
                                </section>

                                <section className="content__card mt-0!">
                                    <h2 className="text-lg font-semibold">Embed Script</h2>
                                    <p className="text-xs text-gray-500">
                                        Use the generated script to enable your chatbot on your website.
                                    </p>
                                    <div className="my-1 flex justify-end">
                                        <CopyButton primary label="Copy embed script" text={publicKey && jsSnippet} onError={showToast} />
                                    </div>
                                    <pre className="overflow-x-auto rounded-lg border border-blue-100 p-4 font-mono text-xs leading-relaxed text-emerald-500 select-all"><code>{jsSnippet}</code></pre>
                                </section>
                            </div>

                            <ChatApi publicKey={publicKey} onError={showToast} />

                            <section className="content__card mt-0! flex flex-col @min-[44rem]:col-start-2 @min-[44rem]:row-start-1">
                                <h2 className="text-lg font-semibold">How to install</h2>
                                <ol className="grid flex-1 auto-rows-fr divide-y divide-gray-200">
                                    {[
                                        { Icon: ImEmbed, title: 'Copy the script', description: 'Click the Copy button in Embed Script.' },
                                        { Icon: IoIosDocument, title: 'Paste before </body>', description: 'Add the script just before the closing body tag.' },
                                        { Icon: IoIosRocket, title: 'Publish your website', description: "That's it! Your chatbot will be live." },
                                    ].map(({ Icon, title, description }) => (
                                        <li key={title} className="flex items-start gap-4 py-4 @min-[44rem]:gap-5">
                                            <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-600">
                                                <Icon size={24} aria-hidden="true" />
                                            </div>
                                            <div>
                                                <h3 className="font-semibold">{title}</h3>
                                                <p className="mt-1 text-sm text-gray-500">{description}</p>
                                            </div>
                                        </li>
                                    ))}
                                </ol>
                            </section>
                        </div>
                    </main>
                </div>
            </div>
            <Toast
                message={toast.message}
                type={toast.type}
                isVisible={toast.isVisible}
                onClose={hideToast}
            />
        </>
    )
}

export default Integration
