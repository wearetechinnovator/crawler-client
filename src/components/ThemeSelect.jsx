import { useLayoutEffect, useState } from 'react';
import { Select } from 'radix-ui';
import { LuCheck, LuChevronDown, LuMonitor, LuMoon, LuSun } from 'react-icons/lu';

const themes = [
    { value: 'light', label: 'Light', Icon: LuSun, color: 'text-amber-500' },
    { value: 'dark', label: 'Dark', Icon: LuMoon, color: 'text-indigo-500 dark:text-indigo-300' },
    { value: 'system', label: 'System', Icon: LuMonitor, color: 'text-blue-600 dark:text-blue-300' },
];
const storageKey = 'crawl-theme';

function readTheme() {
    try {
        const saved = localStorage.getItem(storageKey);
        return themes.some(theme => theme.value === saved) ? saved : 'system';
    } catch {
        return 'system';
    }
}

export default function ThemeSelect() {
    const [theme, setTheme] = useState(readTheme);
    const selected = themes.find(option => option.value === theme);

    useLayoutEffect(() => {
        const root = document.documentElement;
        const system = window.matchMedia('(prefers-color-scheme: dark)');
        const apply = () => {
            root.classList.toggle('dark', theme === 'dark' || (theme === 'system' && system.matches));
        };

        apply();
        if (theme === 'system') system.addEventListener('change', apply);
        return () => {
            system.removeEventListener('change', apply);
            root.classList.remove('dark');
        };
    }, [theme]);

    function changeTheme(value) {
        setTheme(value);
        try {
            localStorage.setItem(storageKey, value);
        } catch {
            // The selection still works when browser storage is blocked.
        }
    }

    return (
        <Select.Root value={theme} onValueChange={changeTheme}>
            <Select.Trigger
                aria-label={`Theme, ${selected.label}`}
                title={`Theme: ${selected.label}`}
                className="group inline-flex h-8 w-8 cursor-pointer items-center justify-center gap-2 rounded-lg
                    border border-outline-variant/70 bg-surface-container-lowest text-xs font-medium text-on-surface
                    shadow-xs transition-colors hover:border-blue-400 focus-visible:outline-2 focus-visible:outline-blue-500
                    data-[state=open]:border-blue-400 data-[state=open]:ring-2 data-[state=open]:ring-blue-500/15
                    @min-[26rem]:w-28 @min-[26rem]:px-2.5"
            >
                <selected.Icon size={16} className={selected.color} aria-hidden="true" />
                <span className="hidden flex-1 text-left @min-[26rem]:block">
                    <Select.Value />
                </span>
                <Select.Icon asChild>
                    <LuChevronDown className="hidden text-on-surface-variant transition-transform group-data-[state=open]:rotate-180 @min-[26rem]:block" />
                </Select.Icon>
            </Select.Trigger>
            <Select.Portal>
                <Select.Content
                    position="popper" align="end" sideOffset={7} collisionPadding={8}
                    className="z-1000 w-44 rounded-xl border border-outline-variant/60 bg-surface-container-lowest
                        p-1.5 text-on-surface shadow-xl motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95"
                >
                    <Select.Viewport>
                        <Select.Group>
                            <Select.Label className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-on-surface-variant">
                                Theme
                            </Select.Label>
                            {themes.map(({ value, label, Icon, color }) => (
                                <Select.Item
                                    key={value} value={value}
                                    className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px]
                                        font-medium outline-none data-highlighted:bg-surface-container-high
                                        data-[state=checked]:bg-blue-500/10 data-[state=checked]:text-blue-600
                                        dark:data-[state=checked]:text-blue-300"
                                >
                                    <Icon size={16} className={color} aria-hidden="true" />
                                    <Select.ItemText>{label}</Select.ItemText>
                                    <Select.ItemIndicator className="ml-auto">
                                        <LuCheck size={15} strokeWidth={2.5} />
                                    </Select.ItemIndicator>
                                </Select.Item>
                            ))}
                        </Select.Group>
                    </Select.Viewport>
                </Select.Content>
            </Select.Portal>
        </Select.Root>
    );
}
