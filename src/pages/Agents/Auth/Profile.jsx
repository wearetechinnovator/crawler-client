import { useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Tabs } from "radix-ui";
import { AlertCircle, Camera, CircleCheck, Eye, EyeOff, KeyRound, LockKeyhole, UserRound } from "lucide-react";
import Avatar from "@/components/agent/Avatar";
import "./profile.css";

async function makeAvatar(file) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
        throw new Error("Choose a JPG, PNG or WebP file up to 5 MB.");
    }
    const image = await createImageBitmap(file).catch(() => {
        throw new Error("Unable to read this image. Choose another photo.");
    });
    try {
        const side = Math.min(image.width, image.height);
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 256;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, 256, 256);
        ctx.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, 256, 256);
        return canvas.toDataURL("image/jpeg", 0.86);
    } finally {
        image.close();
    }
}

function Feedback({ error, success }) {
    if (error) return <p className="account-feedback invalid" role="alert"><AlertCircle size={16} />{error}</p>;
    if (success) return <p className="account-feedback" role="status"><CircleCheck size={16} />{success}</p>;
    return null;
}

function Details({ agent, saveProfile }) {
    const fileInput = useRef(null);
    const [changes, setChanges] = useState({});
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [saved, setSaved] = useState(false);
    const values = { ...agent, ...changes };
    const dirty = Object.keys(changes).some(key => (agent[key] || "") !== (changes[key] || ""));

    function change(field, value) {
        setSaved(false);
        setError("");
        setChanges(prev => ({ ...prev, [field]: value }));
    }

    function reset() {
        setChanges({});
        setError("");
        setSaved(false);
    }

    async function selectPhoto(event) {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;
        setBusy(true);
        setSaved(false);
        try {
            change("profile_img", await makeAvatar(file));
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    }

    async function submit(event) {
        event.preventDefault();
        if (busy || !dirty) return;
        setBusy(true);
        setError("");
        try {
            const { name, email, phone = "", address = "" } = values;
            await saveProfile({ name, email, phone, address, profile_img: changes.profile_img });
            setChanges({});
            setSaved(true);
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    }

    return (
        <form onSubmit={submit}>
            <fieldset disabled={busy}>
                <div className="account-photo">
                    <Avatar name={values.name} photo={values.profile_img} />
                    <div>
                        <h2>Profile photo</h2>
                        <p>JPG, PNG or WebP up to 5 MB</p>
                    </div>
                    <div className="account-photo-actions">
                        <input ref={fileInput} hidden type="file" aria-label="Profile photo" accept="image/jpeg,image/png,image/webp" onChange={selectPhoto} />
                        <button type="button" className="desk-button secondary" onClick={() => fileInput.current.click()}>
                            <Camera size={16} />{values.profile_img ? "Change photo" : "Upload photo"}
                        </button>
                        {values.profile_img && <button type="button" className="account-remove" onClick={() => change("profile_img", null)}>Remove</button>}
                    </div>
                </div>
                <div className="account-fields">
                    <label>Full name
                        <input name="name" autoComplete="name" required maxLength={100} value={values.name || ""} onChange={e => change("name", e.target.value)} />
                    </label>
                    <label>Email address
                        <input type="email" name="email" autoComplete="email" required maxLength={254} value={values.email || ""} onChange={e => change("email", e.target.value)} />
                        <small>Use this email to sign in.</small>
                    </label>
                    <label>Phone number
                        <input type="tel" name="phone" autoComplete="tel" maxLength={30} placeholder="Add a phone number" value={values.phone || ""} onChange={e => change("phone", e.target.value)} />
                    </label>
                    <label>Address
                        <textarea name="address" autoComplete="street-address" maxLength={500} rows={2} placeholder="Add your address" value={values.address || ""} onChange={e => change("address", e.target.value)} />
                    </label>
                </div>
                <div className="account-actions">
                    <Feedback error={error} success={saved && "Profile saved."} />
                    <button className="desk-button secondary" type="button" disabled={!dirty && !error} onClick={reset}>Cancel</button>
                    <button className="desk-button" type="submit" disabled={!dirty}>Save changes</button>
                </div>
            </fieldset>
        </form>
    );
}

function PasswordField({ label, name }) {
    const [visible, setVisible] = useState(false);
    const current = name === "current_password";
    return (
        <div className="account-secret">
            <label htmlFor={name}>{label}</label>
            <div>
                <input type={visible ? "text" : "password"} id={name} name={name} required minLength={current ? 1 : 8}
                    autoComplete={current ? "current-password" : "new-password"} />
                <button type="button" className="desk-icon" onClick={() => setVisible(v => !v)}
                    aria-label={(visible ? "Hide " : "Show ") + label.toLowerCase()}>
                    {visible ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
            </div>
        </div>
    );
}

function Password({ changePassword, email }) {
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const [saved, setSaved] = useState(false);

    async function submit(event) {
        event.preventDefault();
        if (busy) return;
        const form = event.currentTarget;
        const { current_password, new_password, confirm_password } = Object.fromEntries(new FormData(form));
        if (new_password !== confirm_password) return setError("The new passwords don’t match.");
        if (current_password === new_password) return setError("Choose a different password.");
        setBusy(true);
        setError("");
        try {
            await changePassword({ current_password, new_password });
            form.reset();
            setSaved(true);
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    }

    return (
        <form onSubmit={submit} onChange={() => { setError(""); setSaved(false); }}>
            <fieldset disabled={busy}>
                <input hidden readOnly autoComplete="username" value={email || ""} />
                <div className="account-password">
                    <div className="account-instructions">
                        <span><LockKeyhole size={22} /></span>
                        <div><h2>Change password</h2>
                            <p>Use at least 8 characters. Updating your password signs you out on other devices.</p>
                        </div>
                    </div>
                    <PasswordField name="current_password" label="Current password" />
                    <PasswordField name="new_password" label="New password" />
                    <PasswordField name="confirm_password" label="Confirm new password" />
                </div>
                <div className="account-actions">
                    <Feedback error={error} success={saved && "Password updated."} />
                    <button type="submit" className="desk-button">{busy ? "Updating…" : "Update password"}</button>
                </div>
            </fieldset>
        </form>
    );
}

export default function Profile() {
    const { data: { agent }, saveProfile, changePassword } = useOutletContext();
    return (
        <div className="desk-overview">
            <div className="desk-page account-page">
                <div className="desk-heading">
                    <h1>My profile</h1>
                    <p>Manage your personal details and sign-in settings.</p>
                </div>
                <Tabs.Root className="desk-card account-card" defaultValue="details">
                    <Tabs.List className="account-tabs" aria-label="Profile settings">
                        <Tabs.Trigger value="details"><UserRound size={17} />Details</Tabs.Trigger>
                        <Tabs.Trigger value="password"><KeyRound size={17} />Password</Tabs.Trigger>
                    </Tabs.List>
                    <Tabs.Content value="details" forceMount>
                        <Details agent={agent} saveProfile={saveProfile} />
                    </Tabs.Content>
                    <Tabs.Content value="password">
                        <Password changePassword={changePassword} email={agent.email} />
                    </Tabs.Content>
                </Tabs.Root>
            </div>
        </div>
    );
}
