"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

interface ThemeToggleProps {
    className?: string;
}

const subscribeToMount = () => () => {};
const getClientMountSnapshot = () => true;
const getServerMountSnapshot = () => false;

export function ThemeToggle({ className }: ThemeToggleProps) {
    const { theme, setTheme } = useTheme();
    const mounted = React.useSyncExternalStore(subscribeToMount, getClientMountSnapshot, getServerMountSnapshot);

    if (!mounted) return <span className={className} aria-hidden="true" />;

    const dark = theme === "dark";
    return (
        <button
            type="button"
            onClick={() => setTheme(dark ? "light" : "dark")}
            className={className}
            title={`Switch to ${dark ? "light" : "dark"} theme`}
            aria-label={`Switch to ${dark ? "light" : "dark"} theme`}
        >
            {dark ? <Sun size={17} strokeWidth={1.7} aria-hidden="true" /> : <Moon size={17} strokeWidth={1.7} aria-hidden="true" />}
        </button>
    );
}
