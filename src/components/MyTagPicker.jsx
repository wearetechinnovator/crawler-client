import { useState } from 'react'
import { LuX } from 'react-icons/lu'

const MyTagPicker = ({ value, onChange }) => {
	const [localTags, setLocalTags] = useState([])
	const tags = value ?? localTags

	function updateTags(nextTags) {
		if (value == null) setLocalTags(nextTags)
		onChange?.(nextTags)
	}

	function handleInput(event) {
		const parts = event.target.value.split(/[\s,]+/)
		if (parts.length === 1) return
		event.target.value = parts.pop()

		const newTags = parts.filter(Boolean)

		if (newTags.length) updateTags([...tags, ...newTags])
	}

	return (
		<div className="flex min-h-9 flex-wrap items-center gap-2 rounded border border-gray-300 px-3 py-1.5 text-sm focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20">
			{tags.map((tag, index) => (
				<span key={index} className="flex max-w-full items-center gap-1 rounded-md bg-blue-100 px-2 py-1 text-xs text-blue-800">
					<span className="break-all">{tag}</span>
					<button
						type="button"
						aria-label={`Remove ${tag}`}
						onClick={() => updateTags(tags.filter((_, i) => i !== index))}
						className="cursor-pointer hover:text-blue-950"
					>
						<LuX size={14} />
					</button>
				</span>
			))}
			<input
				name="tag"
				aria-label="Add a domain"
				placeholder={tags.length ? '' : 'Separate domains with a space or comma'}
				onChange={handleInput}
				className="min-w-24 flex-1 bg-transparent outline-none"
			/>
		</div>
	)
}

export default MyTagPicker;
