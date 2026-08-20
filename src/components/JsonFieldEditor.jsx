import React, { useState, useRef, useReducer, useEffect } from "react";
import { Copy, Download, Braces } from "lucide-react";

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------

const SAMPLE = {
	id: 1042,
	status: "active",
	role: "editor",
	verified: true,
	profile: { displayName: "J. Rivera", country: "MX", theme: "dark" },
	tags: ["beta", "priority"],
	lastLogin: null,
};

function typeOf(v) {
	if (v === null) return "null";
	if (Array.isArray(v)) return "array";
	return typeof v; // 'object' | 'string' | 'number' | 'boolean'
}

function pathKey(path) {
	return JSON.stringify(path);
}

function getAtPath(obj, path) {
	let cur = obj;
	for (const k of path) cur = cur[k];
	return cur;
}

function setAtPath(obj, path, value) {
	let cur = obj;
	for (let i = 0; i < path.length - 1; i++) cur = cur[path[i]];
	cur[path[path.length - 1]] = value;
}

function coerce(str) {
	try {
		return JSON.parse(str);
	} catch (e) {
		return str;
	}
}

function pill(v) {
	const t = typeOf(v);
	if (t === "string") return v.length ? v : '""';
	if (t === "null") return "null";
	return String(v);
}

function dedupe(arr) {
	const seen = new Map();
	const out = [];
	for (const v of arr) {
		const key = typeOf(v) + ":" + JSON.stringify(v);
		if (!seen.has(key)) {
			seen.set(key, true);
			out.push(v);
		}
	}
	return out;
}

function collectValueSets(node, sets) {
	const t = typeOf(node);
	if (t === "object") {
		for (const k in node) collectValueSets(node[k], sets);
	} else if (t === "array") {
		node.forEach((v) => collectValueSets(v, sets));
	} else if (t === "string") {
		sets.string.add(node);
	} else if (t === "number") {
		sets.number.add(node);
	} else if (t === "boolean") {
		sets.boolean.add(node);
	}
}

function countLeaves(node) {
	const t = typeOf(node);
	if (t === "object") return Object.values(node).reduce((n, v) => n + countLeaves(v), 0);
	if (t === "array") return node.reduce((n, v) => n + countLeaves(v), 0);
	return 1;
}

function buildTypedOutput(node, path, meta) {
	const t = typeOf(node);
	if (t === "object") {
		const out = {};
		for (const k in node) out[k] = buildTypedOutput(node[k], path.concat(k), meta);
		return out;
	}
	if (t === "array") {
		return node.map((v, i) => buildTypedOutput(v, path.concat(i), meta));
	}
	let type = meta.get(pathKey(path)) || "default";
	if (t === "string" && node === "") type = "empty";
	return { value: node, type };
}

// Recursively tag every non-empty, non-null leaf as "other" so the UI
// pre-selects "Other…" and pre-fills the value on load.
function markOtherForValues(node, path, meta) {
	const t = typeOf(node);
	if (t === "object") {
		for (const k in node) markOtherForValues(node[k], path.concat(k), meta);
	} else if (t === "array") {
		node.forEach((v, i) => markOtherForValues(v, path.concat(i), meta));
	} else if (node !== null && node !== "") {
		meta.set(pathKey(path), "other");
	}
}

function pathLabel(path) {
	if (!path.length) return <span className="text-slate-200">root</span>;
	const parts = [];
	path.forEach((seg, i) => {
		if (typeof seg === "number") {
			parts.push(
				<span key={i + "wrap"}>
					<span className="text-slate-600">[</span>
					<span className="text-slate-100">{seg}</span>
					<span className="text-slate-600">]</span>
				</span>
			);
		} else {
			parts.push(
				<span key={i + "wrap"}>
					{i > 0 && <span className="text-slate-600">.</span>}
					<span className="text-slate-100">{seg}</span>
				</span>
			);
		}
	});
	return parts;
}

function highlightJSON(jsonStr) {
	const regex =
		/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false)\b|\bnull\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g;
	const nodes = [];
	let lastIndex = 0;
	let m;
	let key = 0;
	while ((m = regex.exec(jsonStr))) {
		if (m.index > lastIndex) {
			nodes.push(<React.Fragment key={key++}>{jsonStr.slice(lastIndex, m.index)}</React.Fragment>);
		}
		const match = m[0];
		let cls = "text-teal-300";
		if (/^"/.test(match)) cls = /:$/.test(match) ? "text-indigo-300" : "text-amber-400";
		else if (/true|false/.test(match)) cls = "text-purple-300";
		else if (/null/.test(match)) cls = "text-slate-500";
		nodes.push(
			<span key={key++} className={cls}>
				{match}
			</span>
		);
		lastIndex = regex.lastIndex;
	}
	if (lastIndex < jsonStr.length) {
		nodes.push(<React.Fragment key={key++}>{jsonStr.slice(lastIndex)}</React.Fragment>);
	}
	return nodes;
}

const BADGE_COLORS = {
	string: "text-amber-400 bg-amber-400/10",
	number: "text-teal-300 bg-teal-300/10",
	boolean: "text-purple-300 bg-purple-300/10",
	null: "text-slate-400 bg-slate-500/10",
};

const TAG_COLORS = {
	default: "text-slate-500",
	empty: "text-orange-400",
	other: "text-sky-400",
	timestamp: "text-fuchsia-400",
};

// ---------------------------------------------------------------------------
// leaf row: the dropdown + Other / Timestamp text fields
// ---------------------------------------------------------------------------

function LeafRow({ path, value, depth, sets, presets, tag, onCommit }) {
	const t = typeOf(value);
	const [extraMode, setExtraMode] = useState(tag === "other" ? "other" : null);
	const [otherText, setOtherText] = useState(
		tag === "other" ? (t === "string" ? String(value) : JSON.stringify(value)) : ""
	);
	const [tsText, setTsText] = useState("");

	let typeOptions = [];
	if (t === "string") typeOptions = Array.from(sets.string);
	else if (t === "number") typeOptions = Array.from(sets.number);
	else if (t === "boolean") typeOptions = [true, false];
	else if (t === "null") typeOptions = [null];

	const options = dedupe(["",...presets]).slice(0, 25);
	const selectedIndex = options.findIndex((o) => JSON.stringify(o) === JSON.stringify(value));
	const selectValue = extraMode ? extraMode : String(selectedIndex >= 0 ? selectedIndex : 0);

	function handleSelectChange(e) {
		const v = e.target.value;
		if (v === "other") {
			setExtraMode("other");
			setOtherText("");
		} else if (v === "timestamp") {
			setExtraMode("timestamp");
			const now = new Date().toISOString();
			setTsText("");
			onCommit(path, coerce(now), "timestamp");
		} else {
			setExtraMode(null);
			onCommit(path, options[Number(v)], "default");
		}
	}

	function commitOther() {
		onCommit(path, coerce(otherText), "other");
	}
	function commitTs() {
		onCommit(path, coerce(tsText), "timestamp");
	}

	const indent = 10 + depth * 16;

	return (
		<div className="border-t border-slate-800/60 hover:bg-white/[0.02]">
			<div className="flex items-center gap-2 px-2.5 py-1.5" style={{ paddingLeft: indent }}>
				<span
					className={
						"text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded shrink-0 font-mono " +
						(BADGE_COLORS[t] || "")
					}
				>
					{t}
				</span>
				<span className="font-mono text-xs text-slate-400 truncate flex-1 min-w-0">{pathLabel(path)}</span>
				<span className={"text-[10px] font-mono uppercase shrink-0 " + (TAG_COLORS[tag] || "text-slate-500")}>
					{tag}
				</span>
				<div className="w-56 shrink-0">
					<select
						value={selectValue}
						onChange={handleSelectChange}
						className="w-full bg-slate-950 border border-slate-800 text-slate-100 text-xs rounded-md px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-amber-400/30 focus:border-amber-500/50"
					>
						{options.map((opt, i) => (
							<option key={i} value={i}>
								{pill(opt)}
							</option>
						))}
						<option value="timestamp">Timestamp…</option>
						<option value="other">Other…</option>
					</select>
				</div>
			</div>

			{extraMode === "other" && (
				<div className="px-2.5 pb-2" style={{ paddingLeft: indent }}>
					<input
						autoFocus
						type="text"
						value={otherText}
						onChange={(e) => setOtherText(e.target.value)}
						onKeyDown={(e) => {
							if (e.key === "Enter") commitOther();
						}}
						onBlur={commitOther}
						placeholder="type a value…"
						className="w-full bg-slate-950 border border-slate-800 text-slate-100 text-xs rounded-md px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-sky-400/30 focus:border-sky-500/50"
					/>
				</div>
			)}

			{extraMode === "timestamp" && (
				<div className="px-2.5 pb-2" style={{ paddingLeft: indent }}>
					<input
						autoFocus
						type="text"
						value={''}
						onChange={(e) => setTsText(e.target.value)}
						onKeyDown={(e) => {
							if (e.key === "Enter") commitTs();
						}}
						onBlur={commitTs}
						placeholder="Date time Format eg: D-MM-YYYY"
						className="w-full bg-slate-950 border border-slate-800 text-slate-100 text-xs rounded-md px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-fuchsia-400/30 focus:border-fuchsia-500/50"
					/>
				</div>
			)}
		</div>
	);
}

// ---------------------------------------------------------------------------
// raw-edit row: replace an entire object/array branch as pasted JSON
// ---------------------------------------------------------------------------

function RawEditRow({ path, value, depth, onApply, onCancel }) {
	const [text, setText] = useState(() => JSON.stringify(value, null, 2));
	const [err, setErr] = useState("");

	function apply() {
		try {
			const parsed = JSON.parse(text);
			setErr("");
			onApply(path, parsed);
		} catch (e) {
			setErr("Invalid JSON: " + e.message);
		}
	}

	return (
		<div className="border-t border-slate-800/60 px-2.5 py-2" style={{ paddingLeft: 10 + depth * 16 }}>
			<textarea
				value={text}
				onChange={(e) => setText(e.target.value)}
				spellCheck={false}
				className="w-full min-h-[90px] bg-slate-950 border border-slate-800 text-slate-100 text-xs font-mono rounded-md px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400/30 focus:border-amber-500/50"
			/>
			{err && <p className="text-red-400 text-xs mt-1">{err}</p>}
			<div className="flex gap-2 mt-2">
				<button
					onClick={apply}
					className="text-xs font-semibold px-3 py-1.5 rounded-md bg-amber-400 text-slate-950 hover:brightness-105"
				>
					Apply
				</button>
				<button
					onClick={onCancel}
					className="text-xs font-semibold px-3 py-1.5 rounded-md border border-slate-800 text-slate-300 hover:border-slate-600"
				>
					Cancel
				</button>
			</div>
		</div>
	);
}

// ---------------------------------------------------------------------------
// main component
// ---------------------------------------------------------------------------

export default function JsonFieldEditor({ userFields }) {
	const [rawInput, setRawInput] = useState("");
	const [presetsInput, setPresetsInput] = useState("");
	const [error, setError] = useState("");
	const [openRaw, setOpenRaw] = useState(null);
	const [toastMsg, setToastMsg] = useState("");
	const toastTimer = useRef(null);

	const dataRef = useRef(null);
	const metaRef = useRef(new Map());
	const [, bump] = useReducer((x) => x + 1, 0);

	useEffect(() => () => clearTimeout(toastTimer.current), []);

	useEffect(() => {
		if (userFields) {
			setPresetsInput(userFields)
		}
	}, [userFields])

	function showToast(msg) {
		setToastMsg(msg);
		clearTimeout(toastTimer.current);
		toastTimer.current = setTimeout(() => setToastMsg(""), 1600);
	}

	function applyEdit(path, newValue, kind) {
		if (path.length === 0) dataRef.current = newValue;
		else setAtPath(dataRef.current, path, newValue);
		if (kind) metaRef.current.set(pathKey(path), kind);
		bump();
	}

	function handleRawApply(path, parsedValue) {
		if (path.length === 0) dataRef.current = parsedValue;
		else setAtPath(dataRef.current, path, parsedValue);
		const prefix = pathKey(path).slice(0, -1);
		for (const k of Array.from(metaRef.current.keys())) {
			if (k.startsWith(prefix)) metaRef.current.delete(k);
		}
		setOpenRaw(null);
		bump();
		showToast("Updated");
	}

	function handleLoad() {
		setError("");
		const raw = rawInput.trim();
		if (!raw) {
			setError("Paste some JSON first.");
			return;
		}
		try {
			dataRef.current = JSON.parse(raw);
			metaRef.current = new Map();
			markOtherForValues(dataRef.current, [], metaRef.current);
			setOpenRaw(null);
			bump();
			showToast("Loaded");
		} catch (e) {
			setError("Could not parse JSON — " + e.message);
		}
	}

	function getGlobalPresets() {
		return presetsInput
			.split(",")
			.map((s) => s.trim())
			.filter((s) => s.length)
			.map(coerce);
	}

	function handleCopy() {
		if (!dataRef.current) {
			showToast("Nothing to copy");
			return;
		}
		const typed = buildTypedOutput(dataRef.current, [], metaRef.current);
		navigator.clipboard
			.writeText(JSON.stringify(typed, null, 2))
			.then(() => showToast("Copied to clipboard"))
			.catch(() => showToast("Copy failed"));
	}

	function handleDownload() {
		if (!dataRef.current) {
			showToast("Nothing to download");
			return;
		}
		const typed = buildTypedOutput(dataRef.current, [], metaRef.current);
		const blob = new Blob([JSON.stringify(typed, null, 2)], { type: "application/json" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = "edited.json";
		a.click();
		URL.revokeObjectURL(url);
	}

	function buildRows(node, path, depth, sets, presetsList, rows) {
		const t = typeOf(node);
		if (t === "object" || t === "array") {
			const keys = t === "object" ? Object.keys(node) : node.map((_, i) => i);
			if (path.length) {
				const key = pathKey(path);
				rows.push(
					<div
						key={key + ":h"}
						className="flex items-center gap-2 px-2.5 py-2 text-xs text-slate-400 border-t border-slate-800/60"
						style={{ paddingLeft: 10 + depth * 16 }}
					>
						<span className="text-indigo-400 font-bold font-mono">{t === "object" ? "{ }" : "[ ]"}</span>
						<span className="font-mono text-xs">{pathLabel(path)}</span>
						<span className="text-slate-600">
							{keys.length} {t === "object" ? "key" : "item"}
							{keys.length === 1 ? "" : "s"}
						</span>
						<button
							onClick={() => setOpenRaw(openRaw === key ? null : key)}
							className="ml-auto text-xs font-semibold px-2 py-1 rounded-md border border-slate-800 hover:border-slate-600 text-slate-300"
						>
							Edit raw
						</button>
					</div>
				);
				if (openRaw === key) {
					rows.push(
						<RawEditRow
							key={key + ":raw"}
							path={path}
							value={node}
							depth={depth}
							onApply={handleRawApply}
							onCancel={() => setOpenRaw(null)}
						/>
					);
				}
			}
			keys.forEach((k) => buildRows(node[k], path.concat(k), depth + 1, sets, presetsList, rows));
		} else {
			const key = pathKey(path);
			const t2 = typeOf(node);
			let tag = metaRef.current.get(key) || "default";
			if (t2 === "string" && node === "") tag = "empty";
			rows.push(
				<LeafRow
					key={key}
					path={path}
					value={node}
					depth={depth}
					sets={sets}
					presets={presetsList}
					tag={tag}
					onCommit={applyEdit}
				/>
			);
		}
	}

	const data = dataRef.current;
	let rows = [];
	let fieldCount = 0;
	if (data !== null && typeof data !== "undefined") {
		const sets = { string: new Set(), number: new Set(), boolean: new Set() };
		collectValueSets(data, sets);
		const presetsList = getGlobalPresets();
		buildRows(data, [], 0, sets, presetsList, rows);
		fieldCount = countLeaves(data);
	}

	const outputText = data !== null && typeof data !== "undefined" ? JSON.stringify(buildTypedOutput(data, [], metaRef.current), null, 2) : null;

	return (
		<div className="mt-5">
			<div className="flex items-stretch gap-4 flex-col md:flex-row ">
				{/* SOURCE PANEL */}
				<section className="w-[40%] bg-white border rounded overflow-hidden flex flex-col shadow">
					<div className="flex items-center justify-between px-3.5 py-3 border-b bg-blue-50">
						<h2 className="text-xs uppercase tracking-widest text-blue-400 font-semibold m-0">Source</h2>
					</div>
					<div className="p-3.5 flex flex-col gap-2.5">
						<label className="text-[11px] uppercase tracking-wide text-slate-600 font-semibold">Paste JSON</label>
						<textarea
							value={rawInput}
							onChange={(e) => setRawInput(e.target.value)}
							spellCheck={false}
							rows={10}
							placeholder={'{\n  "status": "active",\n  "role": "admin"\n}'}
							className="w-full resize-y bg-gray-950 border border-slate-800 rounded-md text-slate-100 text-xs font-mono px-3 py-2.5 leading-relaxed focus:outline-none focus:ring-2 focus:ring-amber-400/30 focus:border-amber-500/50"
						/>
						{error && (
							<div className="text-red-400 text-xs bg-red-400/10 border border-red-400/30 rounded-md px-2.5 py-2">
								{error}
							</div>
						)}
						<div className="flex gap-2 flex-wrap">
							<button
								onClick={handleLoad}
								className="text-xs font-semibold px-3 py-2 rounded-md bg-amber-400 text-slate-950 hover:brightness-105"
							>
								Load JSON
							</button>
						</div>

						<p className="text-slate-600 text-[11px] m-0">
							These become dropdown options on every field. "Timestamp" and "Other…" are always added automatically.
						</p>
					</div>
				</section>

				{/* FIELDS PANEL */}
				<section className="w-[60%] bg-slate-900 border border-slate-800 rounded-lg overflow-hidden flex flex-col">
					<div className="flex items-center justify-between px-3.5 py-3 border-b border-slate-800/70 bg-slate-800/40">
						<h2 className="text-xs uppercase tracking-widest text-slate-400 font-semibold m-0">Fields</h2>
						<span className="text-[11px] text-slate-600">
							{fieldCount > 0 ? `${fieldCount} field${fieldCount === 1 ? "" : "s"}` : ""}
						</span>
					</div>
					<div className="p-1.5">
						{rows.length === 0 ? (
							<div className="py-10 px-5 text-center text-slate-600 text-sm">
								<Braces className="mx-auto mb-2 opacity-50" size={26} />
								Load some JSON to start editing fields.
							</div>
						) : (
							<div>{rows}</div>
						)}
					</div>
				</section>
			</div>
			<section className=" w-full  bg-slate-900 border border-slate-800 rounded-lg overflow-hidden  flex-col">
				<div className="flex items-center justify-between px-3.5 py-3 border-b border-slate-800/70 bg-slate-800/40">
					<h2 className="text-xs uppercase tracking-widest text-slate-400 font-semibold m-0">Output</h2>
					<div className="flex gap-2">
						<button
							onClick={handleCopy}
							className="text-xs font-semibold px-2.5 py-1.5 rounded-md border border-slate-800 text-slate-300 hover:border-slate-600 flex items-center gap-1"
						>
							<Copy size={12} /> Copy
						</button>
						<button
							onClick={handleDownload}
							className="text-xs font-semibold px-2.5 py-1.5 rounded-md border border-slate-800 text-slate-300 hover:border-slate-600 flex items-center gap-1"
						>
							<Download size={12} /> Download
						</button>
					</div>
				</div>
				<div className="p-3.5">
					<pre className="bg-slate-950 border border-slate-800 rounded-md p-3 text-xs leading-relaxed whitespace-pre-wrap break-words max-h-[640px] overflow-auto font-mono m-0">
						{outputText !== null ? highlightJSON(outputText) : "// nothing loaded yet"}
					</pre>
				</div>
			</section>

			{toastMsg && (
				<div className="fixed bottom-5 left-1/2 -translate-x-1/2 bg-slate-800 border border-amber-500/40 text-slate-100 text-sm px-4 py-2.5 rounded-lg shadow-lg z-50">
					{toastMsg}
				</div>
			)}
		</div>
	);
}