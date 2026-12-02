"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useDatabase } from "@/context/DatabaseContext";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Menu, PanelLeft, Plus, Shield, Database } from "lucide-react";
import styles from "./TopBar.module.css";

interface TopBarProps {
    isCollapsed: boolean;
    onToggleCollapse: () => void;
    onOpenMobile: () => void;
    isMobile: boolean;
}

const titles: Record<string, string> = {
    "/dashboard": "Overview",
    "/dashboard/query-studio": "Query Studio",
    "/dashboard/data-visualizer": "Data Visualizer",
    "/dashboard/schema-explorer": "Schema Explorer",
    "/dashboard/database-browser": "Database Browser",
    "/dashboard/report-builder": "Report Builder",
    "/dashboard/data-autoflow": "Data AutoFlow",
    "/dashboard/data-profiler": "Data Profiler",
    "/dashboard/team": "Team",
    "/dashboard/history": "History",
    "/dashboard/saved-queries": "Saved Queries",
    "/dashboard/settings": "Settings",
    "/dashboard/help": "Help & Docs",
};

export default function TopBar({ isCollapsed, onToggleCollapse, onOpenMobile, isMobile }: TopBarProps) {
    const { dbConnected, loading, setShowConnectModal, connections, activeConnectionId, setActiveConnectionId } = useDatabase();
    const { status } = useSession();
    const pathname = usePathname();
    const isGuest = status !== "authenticated";
    const pageTitle = titles[pathname] || "Workspace";

    return (
        <header className={styles.topbar}>
            <div className={styles.leading}>
                {isMobile ? (
                    <button className={styles.iconButton} onClick={onOpenMobile} aria-label="Open navigation"><Menu size={19} /></button>
                ) : isCollapsed ? (
                    <button className={styles.iconButton} onClick={onToggleCollapse} aria-label="Expand navigation"><PanelLeft size={18} /></button>
                ) : null}
                <div className={styles.pageTitle}>
                    <span>Workspace</span>
                    <strong>{pageTitle}</strong>
                </div>
            </div>

            <div className={styles.actions}>
                {isGuest ? (
                    <div className={styles.guestGroup}>
                        <span className={styles.guestBadge}><Shield size={14} aria-hidden="true" /> Guest mode</span>
                        <Link href="/auth/login" className={styles.signIn}>Sign in</Link>
                        <Link href="/auth/register" className={styles.register}>Create account</Link>
                    </div>
                ) : !loading ? (
                    <div className={styles.connectionGroup}>
                        {dbConnected ? (
                            <label className={`${styles.connectionBadge} ${styles.connected}`}>
                                <span className={styles.connectionDot} />
                                <Database size={15} aria-hidden="true" />
                                <select
                                    aria-label="Choose active database connection"
                                    value={activeConnectionId || ""}
                                    onChange={event => setActiveConnectionId(event.target.value)}
                                >
                                    {connections.map(connection => <option key={connection.id} value={connection.id}>{connection.name}</option>)}
                                </select>
                            </label>
                        ) : (
                            <span className={styles.connectionBadge}><span className={styles.connectionDot} /> No database connected</span>
                        )}
                        <button className={styles.connectButton} onClick={() => setShowConnectModal(true)}>
                            <Plus size={15} aria-hidden="true" />
                            <span>{dbConnected ? "Add database" : "Connect database"}</span>
                        </button>
                    </div>
                ) : null}
                <ThemeToggle className={styles.themeButton} />
            </div>
        </header>
    );
}
