"use client";

import { Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAppStore } from "@/stores/app-store";

export function RequestTabs() {
  const { tabs, activeTabId, setActiveTab, closeTab, openTab, updateTab } =
    useAppStore();

  const handleAddTab = () => {
    openTab();
  };

  const handleCloseTab = (tabId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    closeTab(tabId);
  };

  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId);
  };

  const handleRenameTab = (tabId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const tab = tabs?.find((t) => t.id === tabId);
    if (!tab) return;
    const newName = prompt("Tab name:", tab.label);
    if (newName !== null && newName.trim()) {
      updateTab(tabId, { label: newName.trim() });
    }
  };

  if (!tabs || tabs.length === 0) {
    return (
      <div className="flex h-10 items-center border-b bg-muted/30 px-2">
        <Button
          variant="ghost"
          size="sm"
          className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground"
          onClick={handleAddTab}
        >
          <Plus className="h-3 w-3 mr-1" />
          New Tab
        </Button>
      </div>
    );
  }

  return (
    <div className="flex h-10 items-center border-b bg-muted/30">
      <div className="flex h-full items-center overflow-x-auto">
        {tabs.map((tab) => (
          <div
            key={tab.id}
            className={`group flex h-full cursor-pointer items-center gap-1.5 border-r px-3 text-sm transition-colors ${
              tab.id === activeTabId
                ? "border-b-2 border-b-primary bg-background text-foreground"
                : "bg-muted/20 text-muted-foreground hover:bg-muted/50 hover:text-foreground"
            }`}
            onClick={() => handleTabClick(tab.id)}
          >
            <span className="flex items-center gap-1.5 truncate">
              <span className="flex-shrink-0 font-mono text-xs opacity-60">
                {tab.method}
              </span>
              <span className="max-w-[120px] truncate">{tab.label}</span>
            </span>
            <button
              className={`flex h-4 w-4 items-center justify-center rounded transition-colors ${
                tab.id === activeTabId
                  ? "opacity-100 hover:bg-destructive/20"
                  : "opacity-0 group-hover:opacity-100 hover:bg-destructive/20"
              }`}
              onClick={(e) => handleCloseTab(tab.id, e)}
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
      </div>
      <Button
        variant="ghost"
        size="sm"
        className="h-full rounded-r-none text-muted-foreground hover:text-foreground"
        onClick={handleAddTab}
      >
        <Plus className="h-3 w-3" />
      </Button>
    </div>
  );
}
