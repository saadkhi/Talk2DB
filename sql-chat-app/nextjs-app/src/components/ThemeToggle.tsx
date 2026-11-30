"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Sun, Moon } from "lucide-react";

const subscribeToMount = () => () => {};
const getClientMountSnapshot = () => true;
const getServerMountSnapshot = () => false;

export function ThemeToggle() {
    const { theme, setTheme } = useTheme();
    const mounted = React.useSyncExternalStore(
        subscribeToMount,
        getClientMountSnapshot,
        getServerMountSnapshot,
    );

    if (!mounted) return <div style={{ width: 32, height: 32 }} />;

    return (
        <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="p-2 rounded-md hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
            title="Toggle theme"
        >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>
    );
}
