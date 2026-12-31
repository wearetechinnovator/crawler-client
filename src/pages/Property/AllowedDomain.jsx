import { updateProperty } from "@/api/property";
import MyTagPicker from "@/components/MyTagPicker";
import { setAllowedDomains } from "@/store/propertySlice";
import { useState } from "react";
import { useDispatch } from "react-redux";

const AllowedDomain = ({ property, showToast }) => {
    const dispatch = useDispatch();
    const [draft, setDraft] = useState(null);
    const [saving, setSaving] = useState(false);
    const domains = draft ?? property?.allowed_origins ?? [];

    if (!property?._id) return null;

    const handleSaveDomain = async (event) => {
        event.preventDefault();
        if (saving) return;

        const form = event.currentTarget;
        const pending = form.elements.tag.value.trim();
        const nextDomains = pending ? [...domains, pending] : domains;

        try {
            setSaving(true);
            const { res, status } = await updateProperty({ allowed_origins: nextDomains }, property._id);
            if (status !== 200) {
                return showToast({ message: res.err, type: 'error' });
            }

            dispatch(setAllowedDomains({ id: property._id, domains: nextDomains }));
            setDraft(null);
            form.reset();
            showToast({ message: res.msg, type: 'success' });
        } catch {
            showToast({ message: "Could not save domains. Please try again.", type: 'error' });
        } finally {
            setSaving(false);
        }
    }


    
    return (
        <section className="@container mt-3 rounded-lg border border-slate-100 bg-white p-4 shadow-sm dark:border-gray-400/30">
            <div className="flex items-center gap-2.5">
                <h2 className="font-semibold">Allowed Origins</h2>
            </div>
            <p className="mt-2 text-xs leading-5 text-gray-600">
                Manage which websites are authorized to embed and use your chatbot. Make sure to include `https://` in the website URL (e.g., `https://example.com`).
            </p>

            <form className="mt-4" onSubmit={handleSaveDomain}>
                <fieldset disabled={saving} className="flex min-w-0 flex-col gap-3">
                    <MyTagPicker value={domains} onChange={setDraft} />
                    <button
                        type="submit"
                        className="h-9 self-end cursor-pointer rounded bg-blue-600 px-3 text-xs font-semibold
                         text-white transition-colors hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60"
                    >
                        {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </fieldset>
            </form>
        </section>
    )
}

export default AllowedDomain
