import React, { useEffect, useState } from 'react';
import { motion } from "motion/react";
import { IoClose } from 'react-icons/io5';
import { RiAiGenerate2 } from 'react-icons/ri';
import { MdContentCopy } from 'react-icons/md';
import { exportCode } from '@/api/webhook';
import useToast from '@/hooks/useToast';
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { coldarkCold } from "react-syntax-highlighter/dist/esm/styles/prism";



const ExportPayloadDialog = ({ open, setOpen, payload }) => {
    const [loading, setLoading] = useState('');
    const [lang, setLang] = useState('');
    const [code, setCode] = useState('')
    const { toast, showToast, hideToast } = useToast();
    const [copy, setCopy] = useState(false);



    const handleCopy = () => {
        setCopy(false);
        setTimeout(() => {
            setCopy(true);
        }, [1000])
    }

    const colseDialog = () => {
        setOpen(false);
    }

    useEffect(() => {
        if (!lang) return;

        (async () => {
            try {
                setLoading(true);
                const { res, status } = await exportCode(payload, lang);
                if (status !== 200) {
                    return showToast({ message: res.err, type: 'error' });
                }

                setCode(res.data);
            } catch (err) {
                return showToast({ message: "Something went wrong", type: 'error' });
            } finally {
                setLoading(false);
            }
        })()
    }, [lang])


    if (!open) {
        return;
    }

    return (
        <div onClick={colseDialog} className='w-full h-full bg-[#00000027] z-99999 absolute top-0 flex items-center justify-center backdrop-blur-[2px]' >
            <motion.div
                className='rounded-lg bg-white w-[60%] p-6 relative'
                initial={{ y: -100 }}
                animate={{ y: 0 }}
                transition={{
                    duration: 0.4,
                    ease: "easeOut",
                }}
                onClick={(e) => { e.stopPropagation() }}
            >
                <div onClick={colseDialog}
                    className='absolute bg-white p-1 rounded-full shadow -top-3 -right-3 cursor-pointer hover:text-red-400'>
                    <IoClose size={20} />
                </div>

                <div className='w-full flex items-center justify-between'>
                    <h1 className='font-semibold'>
                        <RiAiGenerate2 className='inline mr-1' size={22} />
                        Generate Code
                    </h1>

                    <div>
                        <select
                            name="lang"
                            id="lang"
                            value={lang}
                            onChange={(e) => setLang(e.target.value)}
                            className="border text-xs rounded border-blue-400 outline-none px-1.5 py-1 bg-blue-50"
                        >
                            <option value="">Select Language</option>

                            <option value="javascript">JavaScript</option>
                            <option value="typescript">TypeScript</option>
                            <option value="python">Python</option>
                            <option value="php">PHP</option>
                            <option value="java">Java</option>
                            <option value="csharp">C#</option>
                            <option value="c">C</option>
                            <option value="cpp">C++</option>
                            <option value="go">Go</option>
                            <option value="rust">Rust</option>
                            <option value="ruby">Ruby</option>
                            <option value="swift">Swift</option>
                            <option value="kotlin">Kotlin</option>
                            <option value="dart">Dart</option>
                            <option value="r">R</option>
                            <option value="scala">Scala</option>
                            <option value="groovy">Groovy</option>
                            <option value="lua">Lua</option>
                            <option value="perl">Perl</option>
                            <option value="elixir">Elixir</option>
                            <option value="haskell">Haskell</option>
                            <option value="powershell">PowerShell</option>
                            <option value="objective-c">Objective-C</option>
                            <option value="shell">Shell</option>
                        </select>
                        {loading && <div className='loading spin-icon inline-block ml-1 -mb-0.5' />}
                    </div>

                </div>

                <div className='min-h-80 max-h-100 overflow-y-auto border rounded mt-4 relative'>
                    <button className='absolute right-2 top-2 bg-green-50 border-green-500 rounded text-xs border px-1.5 py-1 text-green-500 font-semibold cursor-pointer'>
                        <MdContentCopy />
                    </button>

                    <SyntaxHighlighter
                        language="javascript"
                        style={coldarkCold}
                        showLineNumbers
                        customStyle={{
                            fontSize: "14px",
                            borderRadius: 0,
                            background: 'none'
                        }}
                        lineNumberStyle={{
                            fontStyle: "normal",
                            background: 'none',
                            fontSize: '12px'
                        }}
                    >
                        {code}
                    </SyntaxHighlighter>
                </div>
                <p className='text-xs mt-2 '>
                    <strong>Warning: </strong>
                    <span className='text-gray-500'>
                        AI-generated code may require adjustments for your specific environment, dependencies, and configuration. Always review and test the code before using it in production.
                    </span>
                </p>
            </motion.div>
        </div>
    )
}

export default ExportPayloadDialog;
