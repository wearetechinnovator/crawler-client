import { useRef, useState } from 'react';
import { LuArrowRightLeft, LuMail, LuX } from 'react-icons/lu';


export default function TransferOwnership({ property, token, showToast }) {
    const dialog = useRef(null);
    const [email, setEmail] = useState('');

    function reviewTransfer(event) {
        event.preventDefault();
        dialog.current.showModal();
    }

    const handleSentInvitation = async () => {
        try {
            const URL = `${import.meta.env.VITE_API_URL}/api/v1/properties/transfer`;
            const req = await fetch(URL, {
                method: 'POST',
                headers: {
                    "Content-Type": 'application/json'
                },
                body: JSON.stringify({
                    email, token,
                    property_id: property?._id
                })
            })
            const res = await req.json();
            if(req.status !== 200) {
                return showToast({ message: res.err, type: 'error' });
            }

            return showToast({ message: res.msg, type: 'success' });

        } catch (err) {
            return showToast({ message: 'Something went wrong', type: 'error' });
        }finally{
            dialog.current.close();
        }
    }


    return (
        <section
            aria-labelledby="transfer-title"
            className="@container mt-3 rounded-lg border border-orange-200 bg-white p-4 shadow-sm dark:border-orange-400/30"
        >
            <div className="flex items-center gap-2.5">
                {/* <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-orange-500/10 text-orange-700 dark:text-orange-300">
                    <LuArrowRightLeft size={17} aria-hidden="true" />
                </span> */}
                <h2 id="transfer-title" className="font-semibold">Transfer Ownership</h2>
            </div>
            <p className="mt-2 text-xs leading-5 text-gray-600">
                Invite another registered user to take over this property and its data.
                You’ll lose ownership when they accept.
            </p>

            <form onSubmit={reviewTransfer} className="mt-4">
                <label htmlFor="new-owner-email" className="text-xs font-medium">New owner’s email address</label>
                <div className="mt-1.5 flex flex-col gap-2 @min-[24rem]:flex-row">
                    <div className="relative min-w-0 flex-1">
                        <LuMail size={15} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                        <input
                            id="new-owner-email"
                            type="email"
                            required
                            placeholder="name@example.com"
                            value={email}
                            onChange={event => setEmail(event.target.value)}
                            className="h-9 w-full rounded border border-gray-300 bg-transparent pl-9 pr-3 text-sm
                                outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={!property}
                        className="h-9 shrink-0 cursor-pointer rounded bg-orange-400 px-3 text-xs font-semibold
                            text-white transition-colors hover:bg-orange-500 disabled:cursor-wait disabled:opacity-60"
                    >
                        Transfer Ownership
                    </button>
                </div>
            </form>

            <dialog
                ref={dialog}
                aria-labelledby="review-transfer-title"
                aria-describedby="review-transfer-description"
                className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl bg-surface-container-lowest p-5 text-on-surface
                    shadow-xl backdrop:bg-slate-950/50 backdrop:backdrop-blur-xs"
            >
                <form method="dialog">
                    <div className="flex items-center justify-between gap-3">
                        <h2 id="review-transfer-title" className="font-semibold">Review ownership transfer</h2>
                        <button aria-label="Close" className="cursor-pointer rounded-md p-1.5 hover:bg-surface-container-high">
                            <LuX size={17} />
                        </button>
                    </div>
                    <p id="review-transfer-description" className="mt-3 text-sm leading-6 wrap-anywhere">
                        <strong>{email}</strong> will become the owner of <strong>{property?.name}</strong> once they accept the invitation.
                    </p>
                    <p className="mt-4 rounded-md bg-orange-500/10 p-3 text-xs text-orange-800 dark:text-orange-200">
                        Preview only. Invitations can’t be sent yet.
                    </p>
                    <div className="mt-5 flex flex-wrap justify-end gap-2 text-xs font-semibold">
                        <button className="cursor-pointer rounded-md border border-outline-variant px-3 py-2 hover:bg-surface-container-high">
                            Cancel
                        </button>
                        <button type="button"
                            onClick={handleSentInvitation}
                            className="cursor-pointer rounded-md bg-orange-700 px-3 py-2 text-white opacity-60">
                            Send invitation
                        </button>
                    </div>
                </form>
            </dialog>
        </section>
    );
}
