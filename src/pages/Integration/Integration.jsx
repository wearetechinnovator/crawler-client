import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import Cookies from 'js-cookie';
import Toast from '../../components/Toast';
import { useSelector } from 'react-redux';
import { useEffect, useState } from 'react';
import { ImEmbed } from "react-icons/im";
import useToast from "@/hooks/useToast";
import { rotateKey } from "@/api/property";
import { FaCheck } from "react-icons/fa6";
import { MdContentCopy } from "react-icons/md";
import { IoIosDocument, IoIosRocket } from "react-icons/io";
import { TiKey } from "react-icons/ti";
import Loading from '../../components/Loading'


const Integration = () => {
    const token = Cookies.get("crawlid");
    const { toast, showToast, hideToast } = useToast();
    const [loading, setLoading] = useState(false);
    const [keyCopy, setKeyCopy] = useState(false);
    const [copied3, setCopied3] = useState(false);
    const propertyId = useSelector(state => state.property.currentPropertyId);
    const [publicKey, setPublicKey] = useState(null);
    const property = useSelector((state) => state.property.properties.find(
        (p) => p._id.toString() === String(propertyId)
    ));
    const jsSnippet = `<script src="${import.meta.env.VITE_WIDGET_DOMAIN}/widget.js" data-key="${publicKey}"></script>`;



    useEffect(() => {
        if (!property) return;

        setPublicKey(property.public_key)
    }, [property])


    const rotateApiKey = async () => {
        try {
            setLoading(true);
            const { res, status } = await rotateKey(propertyId);
            if (status !== 200) {
                showToast({ message: res.err, type: 'error' });
                return
            }

            setPublicKey(res.key)
            return showToast({ message: res.msg, type: 'success' });

        } catch (error) {
            return showToast({ message: 'Something went wrong', type: 'error' });
        } finally {
            setLoading(false);
        }
    }

    const handleCopy = (text, setCopiedState) => {
        navigator.clipboard.writeText(text);
        setCopiedState(true);
        setTimeout(() => setCopiedState(false), 2000);
    };


    return (
        <>
            <div className="h-screen w-full bg-background text-on-background flex fixed">
                <Sidebar activeTab={'integration'} />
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
                                            disabled={loading}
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
                                        <button
                                            type="button"
                                            aria-label="Copy public key"
                                            onClick={() => handleCopy(publicKey, setKeyCopy)}
                                            className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-xs font-semibold hover:text-blue-600"
                                        >
                                            {keyCopy ? <FaCheck /> : <MdContentCopy size={15} />}
                                            {keyCopy ? 'Copied' : 'Copy'}
                                        </button>
                                    </div>
                                </section>

                                <section className="content__card mt-0!">
                                    <h2 className="text-lg font-semibold">Embed Script</h2>
                                    <p className="text-xs text-gray-500">
                                        Use the generated script to enable your chatbot on your website.
                                    </p>
                                    <div className="my-1 flex justify-end">
                                        <button
                                            type="button"
                                            aria-label="Copy embed script"
                                            onClick={() => handleCopy(jsSnippet, setCopied3)}
                                            className="inline-flex cursor-pointer items-center gap-1 rounded bg-blue-600 px-2 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                                        >
                                            {copied3 ? <FaCheck /> : <MdContentCopy />}
                                            {copied3 ? 'Copied' : 'Copy'}
                                        </button>
                                    </div>
                                    <pre className="overflow-x-auto rounded-lg border border-blue-100 p-4 font-mono text-xs leading-relaxed text-emerald-500 select-all"><code>{jsSnippet}</code></pre>
                                </section>
                            </div>

                            <section className="content__card mt-0! flex flex-col">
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
