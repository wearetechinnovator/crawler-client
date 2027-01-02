import JsonEditor from '@/components/JsonEditor';
import 'ace-builds/src-noconflict/mode-python';
import 'ace-builds/src-noconflict/mode-php';
import 'ace-builds/src-noconflict/mode-dart';
import 'ace-builds/src-noconflict/mode-kotlin';
import 'ace-builds/src-noconflict/mode-golang';

export default function CodeEditor({ name, code, mode = 'json' }) {
    return (
        <JsonEditor
            name={name}
            className="my-2"
            value={code}
            mode={mode}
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
    );
}
