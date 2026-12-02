"use client";

import React, { useEffect, useState } from "react";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import styles from "./DashboardShell.module.css";

interface DashboardShellProps {
    children: React.ReactNode;
}

export default function DashboardShell({ children }: DashboardShellProps) {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const updateLayout = () => {
            const width = window.innerWidth;
            const mobile = width < 768;
            setIsMobile(mobile);
            setIsCollapsed(!mobile && width < 1080);
            if (!mobile) setIsMobileOpen(false);
        };
        updateLayout();
        window.addEventListener("resize", updateLayout);
        return () => window.removeEventListener("resize", updateLayout);
    }, []);

    const sidebarWidth = isMobile ? 0 : isCollapsed ? 76 : 256;

    return (
        <div className={styles.shell}>
            <Sidebar
                isCollapsed={isCollapsed}
                isMobileOpen={isMobileOpen}
                onCloseMobile={() => setIsMobileOpen(false)}
                onToggleCollapse={() => setIsCollapsed(value => !value)}
            />
            {isMobileOpen && <button className={styles.scrim} aria-label="Close navigation" onClick={() => setIsMobileOpen(false)} />}
            <div className={styles.main} style={{ marginLeft: sidebarWidth }}>
                <TopBar
                    isCollapsed={isCollapsed}
                    onToggleCollapse={() => setIsCollapsed(value => !value)}
                    onOpenMobile={() => setIsMobileOpen(value => !value)}
                    isMobile={isMobile}
                />
                <main className={styles.content}>
                    <div className={styles.contentInner}>{children}</div>
                </main>
            </div>
        </div>
    );
}
