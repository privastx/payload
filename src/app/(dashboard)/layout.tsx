"use client";

import { useEffect, useState } from "react";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { useAppStore } from "@/stores/app-store";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const {
    loadData,
    saveData,
    collections,
    environments,
    activeEnvironmentId,
    tabs,
    activeTabId,
  } = useAppStore();

  // Guard: don't save until the initial load has completed, so the empty
  // initial store state can never race-overwrite data on the server.
  const [hasLoaded, setHasLoaded] = useState(false);

  useEffect(() => {
    loadData().then(() => setHasLoaded(true));
  }, [loadData]);

  useEffect(() => {
    if (!hasLoaded) return;
    const timeout = setTimeout(() => {
      saveData();
    }, 500);
    return () => clearTimeout(timeout);
  }, [hasLoaded, collections, environments, activeEnvironmentId, tabs, activeTabId, saveData]);

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-hidden">{children}</main>
      </div>
    </div>
  );
}
