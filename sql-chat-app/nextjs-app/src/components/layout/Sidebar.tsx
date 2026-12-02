"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
    BarChart3, Bookmark, ChevronLeft, CircleHelp, Clock3, Code2, Database,
    FileBarChart, Files, Home, LogOut, Network, Settings2, Table2, Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import styles from "./Sidebar.module.css";

interface SidebarProps {
    isCollapsed: boolean;
    isMobileOpen: boolean;
    onCloseMobile: () => void;
    onToggleCollapse: () => void;
}

const primaryItems: { href: string; label: string; icon: LucideIcon }[] = [
    { href: "/dashboard", label: "Overview", icon: Home },
    { href: "/dashboard/query-studio", label: "Query Studio", icon: Code2 },
    { href: "/dashboard/data-visualizer", label: "Data Visualizer", icon: BarChart3 },
    { href: "/dashboard/schema-explorer", label: "Schema Explorer", icon: Network },
    { href: "/dashboard/database-browser", label: "Database Browser", icon: Table2 },
    { href: "/dashboard/report-builder", label: "Report Builder", icon: FileBarChart },
    { href: "/dashboard/data-autoflow", label: "Data AutoFlow", icon: Files },
    { href: "/dashboard/data-profiler", label: "Data Profiler", icon: Database },
];

const libraryItems: { href: string; label: string; icon: LucideIcon }[] = [
    { href: "/dashboard/history", label: "History", icon: Clock3 },
    { href: "/dashboard/saved-queries", label: "Saved Queries", icon: Bookmark },
];

const accountItems: { href: string; label: string; icon: LucideIcon }[] = [
    { href: "/dashboard/team", label: "Team", icon: Users },
    { href: "/dashboard/settings", label: "Settings", icon: Settings2 },
    { href: "/dashboard/help", label: "Help & Docs", icon: CircleHelp },
];

function BrandMark() {
    return <span className={styles.brandMark} aria-hidden="true"><i /><i /><i /><i /></span>;
}

export default function Sidebar({ isCollapsed, isMobileOpen, onCloseMobile, onToggleCollapse }: SidebarProps) {
    const pathname = usePathname();
    const { data: session, status } = useSession();
    const userName = session?.user?.name || session?.user?.email?.split("@")[0] || "Guest workspace";
    const userEmail = session?.user?.email || "Explore the demo workspace";
    const initials = userName.slice(0, 2).toUpperCase();
    const isAuthenticated = status === "authenticated";

    const navGroup = (title: string, items: typeof primaryItems) => (
        <div className={styles.navGroup} key={title}>
            {!isCollapsed && <p className={styles.groupLabel}>{title}</p>}
            {items.map(({ href, label, icon: Icon }) => {
                const active = href === "/dashboard" ? pathname === href : pathname.startsWith(href);
                return (
                    <Link
                        key={href}
                        href={href}
                        onClick={onCloseMobile}
                        className={`${styles.navItem} ${active ? styles.active : ""}`}
                        aria-current={active ? "page" : undefined}
                        title={isCollapsed ? label : undefined}
                    >
                        <Icon size={18} strokeWidth={1.7} aria-hidden="true" />
                        {!isCollapsed && <span>{label}</span>}
                    </Link>
                );
            })}
        </div>
    );

    const content = (
        <div className={`${styles.sidebar} ${isCollapsed ? styles.isCollapsed : ""}`}>
            <div className={styles.header}>
                <Link href="/dashboard" className={styles.brand} onClick={onCloseMobile} aria-label="Talk2DB workspace">
                    <BrandMark />
                    {!isCollapsed && <span>Talk2DB</span>}
                </Link>
                {!isCollapsed && <button className={styles.collapse} onClick={onToggleCollapse} aria-label="Collapse navigation"><ChevronLeft size={17} /></button>}
            </div>
            <nav className={styles.nav} aria-label="Workspace navigation">
                {navGroup("Workspace", primaryItems)}
                {navGroup("Library", libraryItems)}
                {navGroup("Account", accountItems)}
            </nav>
            <div className={styles.footer}>
                <div className={styles.userRow}>
                    <span className={styles.avatar} title={userName}>{initials}</span>
                    {!isCollapsed && (
                        <>
                            <span className={styles.userDetails}>
                                <strong>{userName}</strong>
                                <small>{userEmail}</small>
                            </span>
                            {isAuthenticated ? (
                                <button className={styles.signOut} onClick={() => signOut({ callbackUrl: "/auth/login" })} aria-label="Sign out" title="Sign out"><LogOut size={16} /></button>
                            ) : (
                                <Link className={styles.signOut} href="/auth/login" onClick={onCloseMobile} aria-label="Sign in" title="Sign in"><LogOut size={16} /></Link>
                            )}
                        </>
                    )}
                </div>
                {!isCollapsed && <p className={styles.footerNote}>PostgreSQL workspace</p>}
            </div>
        </div>
    );

    return (
        <>
            <aside className={`${styles.mobileDrawer} ${isMobileOpen ? styles.mobileOpen : ""}`} aria-hidden={!isMobileOpen}>
                {content}
            </aside>
            <aside className={`${styles.desktopDrawer} ${isCollapsed ? styles.desktopCollapsed : ""}`}>
                {content}
            </aside>
        </>
    );
}
