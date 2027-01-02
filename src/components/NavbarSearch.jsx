import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import Cookies from 'js-cookie';
import {
    ArrowRightLeft, Bot, Braces, ChevronRight, CodeXml, CornerDownLeft, Database,
    FilePlus, Globe, KeyRound, LayoutDashboard, Link2, MessageSquare, MessagesSquare,
    MousePointer2, Paintbrush, Pencil, Plus, Search, SearchCheck, Settings2, ShieldCheck,
    Sparkles, UserRound, Users, Webhook, Workflow,
} from 'lucide-react';

const sections = [
    { label: 'Allowed Origins', group: 'Property', icon: ShieldCheck, keywords: 'allowed domains website whitelist' },
    { label: 'Transfer Ownership', group: 'Property', icon: ArrowRightLeft, keywords: 'owner invite' },
    { label: 'AI Behavior Settings', group: 'Property', icon: Bot, keywords: 'creativity response language' },
    { label: 'Custom Prompt & Tone', group: 'Property', icon: Sparkles, keywords: 'system prompt voice' },
    { label: 'Chat API', group: 'Integration', icon: Braces, keywords: 'public chat endpoint api request' },
    { label: 'API call example', group: 'Integration', icon: CodeXml, keywords: 'code snippet nodejs javascript python php dart kotlin golang' },
    { label: 'Public Key', group: 'Integration', icon: KeyRound, keywords: 'rotate api key' },
    { label: 'Embed Script', group: 'Integration', icon: CodeXml, keywords: 'install chatbot' },
    { label: 'How to install', group: 'Integration', icon: FilePlus },
    { label: 'Recent Deliveries', group: 'Webhooks', icon: Workflow, keywords: 'activity logs' },
    { label: 'Launcher', group: 'Widget', icon: MousePointer2 },
    { label: 'Startup Screen', group: 'Widget', icon: LayoutDashboard },
    { label: 'Chat Window', group: 'Widget', icon: MessageSquare },
    { label: 'Setup Contact', group: 'Widget', icon: Link2, keywords: 'contact setup' },
    { label: 'Popular Queries', group: 'Dashboard', icon: Search },
    { label: 'Crawl Status', group: 'Dashboard', icon: SearchCheck },
];

const sectionHash = label => '#' + label.toLowerCase().replace(/[^a-z0-9]+/g, '-');

function searchItems(propertyId) {
    const paths = {
        Property: propertyId && `/property-setting/${propertyId}`,
        Integration: '/integration', Webhooks: '/webhooks', Widget: '/embed-bot', Dashboard: '/dashboard',
    };

    return [
        { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, keywords: 'home overview reports' },
        { label: 'Properties', path: '/properties', icon: Globe, keywords: 'property view list invitations' },
        { label: 'Create Property', path: '/create-property', icon: Plus, keywords: 'new add property' },
        { label: 'Property Settings', path: paths.Property || '/properties', icon: Settings2, keywords: 'general settings' },
        { label: 'Data Source', path: '/data-source', icon: Database, keywords: 'add knowledge website pdf files' },
        { label: 'Widget Settings', path: '/embed-bot', icon: Paintbrush, keywords: 'embed bot customize appearance' },
        { label: 'AI Master Search', path: '/master-search', icon: Sparkles },
        { label: 'Conversations', path: '/conversation', icon: MessagesSquare, keywords: 'chat history' },
        { label: 'Webhooks', path: '/webhooks', icon: Webhook },
        { label: 'Add Webhook', path: '/webhook-add', icon: Plus, keywords: 'create new webhook' },
        { label: 'Integration', path: '/integration', icon: CodeXml },
        { label: 'Agents', path: '/agents', icon: Users, keywords: 'add agent live support' },
        { label: 'Profile Settings', path: '/profile', icon: UserRound, keywords: 'account' },
        ...sections.filter(item => paths[item.group]).map(item => ({
            ...item, path: paths[item.group] + sectionHash(item.label),
        })),
        // These routes need a specific webhook or website selected on the listing page.
        { label: 'Edit Webhook', path: '/webhooks#all-webhooks', icon: Pencil, group: 'Select webhook' },
        { label: 'Verify Website', path: '/data-source', icon: ShieldCheck, group: 'Select website', keywords: 'verification' },
        { label: 'Crawl Website', path: '/data-source', icon: SearchCheck, group: 'Select website', keywords: 'crawl console' },
        ...(Cookies.get('agent_token') ? [
            { label: 'Agent Dashboard', path: '/agent', icon: LayoutDashboard },
            { label: 'Agent Chat', path: '/agent/chat', icon: MessageSquare },
            { label: 'Agent Profile', path: '/agent/profile', icon: UserRound },
        ] : []),
    ];
}

function NavbarSearch() {
    const dialog = useRef(null);
    const list = useRef(null);
    const navigate = useNavigate();
    const location = useLocation();
    const { id } = useParams();
    const currentId = useSelector(state => state.property.currentPropertyId);
    const propertyId = location.pathname.startsWith('/property-setting/') ? id : currentId;
    const [query, setQuery] = useState('');
    const [active, setActive] = useState(0);

    const words = query.toLowerCase().trim().split(/\s+/);
    const results = searchItems(propertyId).filter(item => {
        const text = [item.label, item.group, item.keywords, item.path.split(/[/#]/)[1]].join(' ').toLowerCase();
        return words.every(word => text.includes(word));
    });
    const selected = active < results.length ? active : 0;

    useEffect(() => {
        function shortcut(event) {
            if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return;
            event.preventDefault();
            if (!document.querySelector('dialog[open]')) dialog.current.showModal();
        }
        window.addEventListener('keydown', shortcut);
        return () => window.removeEventListener('keydown', shortcut);
    }, []);

    // The destination navbar mounts with its page, including after lazy route changes.
    useEffect(() => {
        const main = dialog.current.closest('.content__body')?.querySelector('main');
        if (!main || !location.hash) return;
        const target = sections.find(item => sectionHash(item.label) === location.hash);
        const label = location.hash === '#all-webhooks' ? 'All Webhooks' : target?.label;
        if (!label) return;

        const isTab = target?.group === 'Widget';
        const selector = isTab ? '.embed__tab' : 'h1, h2, h3, p.font-semibold';
        const reveal = () => {
            const heading = [...main.querySelectorAll(selector)].find(el => el.textContent.trim() === label);
            if (!heading) return false;
            if (isTab) heading.click();
            heading.scrollIntoView({ block: 'center', inline: 'nearest' });
            if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                heading.animate([{ color: '#7952ff' }, { color: getComputedStyle(heading).color }], { duration: 1400 });
            }
            return true;
        };

        if (reveal()) return;
        // Allowed Origins renders only once the property data is available.
        const observer = new MutationObserver(() => {
            if (reveal()) observer.disconnect();
        });
        observer.observe(main, { childList: true, subtree: true });
        return () => observer.disconnect();
    }, [location.key, location.hash]);

    function resetSearch(value) {
        setQuery(value);
        setActive(0);
        list.current.scrollTop = 0;
    }

    function choose(item) {
        dialog.current.close();
        if (item.path === location.pathname) {
            dialog.current.closest('.content__body')?.querySelector('main')?.scrollTo(0, 0);
            if (!location.hash) return;
        }
        navigate(item.path);
    }

    function handleKeys(event) {
        if (event.nativeEvent.isComposing || !results.length) return;
        if (event.key === 'Enter') {
            event.preventDefault();
            choose(results[selected]);
        } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            const step = event.key === 'ArrowDown' ? 1 : -1;
            const next = (selected + step + results.length) % results.length;
            setActive(next);
            list.current.children[next].scrollIntoView({ block: 'nearest' });
        }
    }

    return (
        <>
            <button type="button" aria-label="Search pages and sections" aria-haspopup="dialog"
                aria-keyshortcuts="Control+k Meta+k" onClick={() => dialog.current.showModal()}
                className="flex h-8 w-8 cursor-pointer items-center justify-center gap-2 rounded-md border border-outline-variant/70 bg-surface-container-lowest text-sm text-on-surface-variant hover:border-blue-500 @min-[45rem]:w-48 @min-[45rem]:justify-between @min-[45rem]:px-2 @min-[54rem]:w-62">
                <Search size={16} aria-hidden="true" />
                <span className="hidden flex-1 text-left @min-[45rem]:block">Search...</span>
                <kbd className="hidden rounded border border-outline-variant px-1 py-0.5 text-xs @min-[45rem]:block">Ctrl K</kbd>
            </button>

            <dialog ref={dialog} aria-label="Search pages and sections"
                onClose={() => resetSearch('')}
                onClick={event => { if (event.target === event.currentTarget) dialog.current.close(); }}
                className="fixed inset-x-0 top-[min(12dvh,6rem)] mx-auto w-[calc(100%-2rem)] max-w-140 overflow-hidden rounded-2xl border-0 bg-white p-0 text-[#191928] shadow-2xl backdrop:bg-slate-950/40 backdrop:backdrop-blur-[3px] dark:bg-slate-900 dark:text-slate-100">
                <div className="flex h-14 items-center gap-3 border-b border-gray-100 px-3 sm:px-5 dark:border-slate-700">
                    <Search size={18} aria-hidden="true" />
                    <input role="combobox" aria-label="Search pages and sections" aria-controls="navbar-results"
                        aria-expanded="true" aria-autocomplete="list" autoComplete="off"
                        aria-activedescendant={results.length ? `navbar-option-${selected}` : undefined}
                        placeholder="Search pages & sections" value={query} onKeyDown={handleKeys}
                        onChange={event => resetSearch(event.target.value)}
                        className="h-full min-w-0 flex-1 bg-transparent text-sm sm:text-[15px] outline-none placeholder:text-gray-500 dark:placeholder:text-gray-400" />
                    <button type="button" aria-label="Close search" onClick={() => dialog.current.close()}
                        className="cursor-pointer rounded border border-gray-200 px-1.5 py-0.5 text-xs hover:bg-gray-100 dark:border-slate-700 dark:hover:bg-slate-800">
                        Esc
                    </button>
                </div>
                <ul ref={list} id="navbar-results" role="listbox" aria-label="Search results"
                    className="max-h-[min(20.5rem,70dvh)] overflow-y-auto overscroll-contain p-2.5 scrollbar-thin empty:hidden">
                    {results.map(({ label, group, icon: Icon }, index) => (
                        <li key={label} id={`navbar-option-${index}`} role="option" aria-selected={index === selected}
                            onMouseMove={() => { if (index !== selected) setActive(index); }} onClick={() => choose(results[index])}
                            className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-3 text-sm aria-selected:bg-[#f0edff] aria-selected:text-[#7045ff] dark:aria-selected:bg-violet-500/20 dark:aria-selected:text-violet-300">
                            <Icon size={17} className="shrink-0" aria-hidden="true" />
                            <span className="flex-1">{label}</span>
                            <span className="text-xs text-gray-500 dark:text-gray-400">{group || 'Page'}</span>
                            {index === selected ? <CornerDownLeft size={16} /> : <ChevronRight size={16} />}
                        </li>
                    ))}
                </ul>
                {!results.length && <p role="status" className="p-8 text-center text-sm text-gray-500 dark:text-gray-400">No matching pages or sections</p>}
            </dialog>
        </>
    );
}

export default NavbarSearch;
